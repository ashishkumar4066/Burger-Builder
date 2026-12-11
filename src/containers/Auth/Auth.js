import React, { Component } from 'react';
import axios from 'axios';

import Input from '../../components/UI/Input/Input';
import Button from '../../components/UI/Button/Button';
import classes from './Auth.module.css';
import Spinner from '../../components/UI/Spinner/Spinner';

const API_KEY = process.env.REACT_APP_FIREBASE_API_KEY;
const AUTH_ENDPOINT = 'https://identitytoolkit.googleapis.com/v1/accounts:';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class Auth extends Component {
	state = {
		controls: {
			email: {
				elementType: 'input',
				elementConfig: {
					type: 'email',
					placeholder: 'Mail Address'
				},
				value: '',
				validation: {
					required: true,
					isEmail: true
				},
				valid: false,
				touched: false
			},
			password: {
				elementType: 'input',
				elementConfig: {
					type: 'password',
					placeholder: 'Password'
				},
				value: '',
				validation: {
					required: true,
					minLength: 6
				},
				valid: false,
				touched: false
			}
		},
		isSignup: true,
		loading: false,
		error: null
	};

	checkValidity(value, rules) {
		let isValid = true;
		if (!rules) {
			return true;
		}

		const trimmedValue = typeof value === 'string' ? value.trim() : value;

		if (rules.required) {
			isValid = trimmedValue !== '' && isValid;
		}

		if (rules.isEmail) {
			isValid = EMAIL_PATTERN.test(trimmedValue) && isValid;
		}

		if (rules.minLength) {
			isValid = value.length >= rules.minLength && isValid;
		}

		if (rules.maxLength) {
			isValid = value.length <= rules.maxLength && isValid;
		}

		return isValid;
	}

	inputChangedHandler = (event, controlName) => {
		const updatedControls = {
			...this.state.controls,
			[controlName]: {
				...this.state.controls[controlName],
				value: event.target.value,
				valid: this.checkValidity(
					event.target.value,
					this.state.controls[controlName].validation
				),
				touched: true
			}
		};
		this.setState({ controls: updatedControls });
	};
	submitHandler = event => {
		event.preventDefault();

		if (!this.formIsValid()) {
			return;
		}

		if (!API_KEY) {
			this.setState({
				loading: false,
				error:
					'Missing Firebase API key. Set REACT_APP_FIREBASE_API_KEY in .env.local and restart the dev server.'
			});
			return;
		}

		this.setState({ loading: true, error: null });

		const endpoint = this.state.isSignup ? 'signUp' : 'signInWithPassword';
		const url = `${AUTH_ENDPOINT}${endpoint}?key=${API_KEY}`;
		const authData = {
			email: this.state.controls.email.value,
			password: this.state.controls.password.value,
			returnSecureToken: true
		};

		axios
			.post(url, authData)
			.then(response => {
				this.setState({ loading: false });

				// Hand the token to App, which owns the auth state and the
				// expiry timer, then leave the auth screen.
				this.props.onAuthSuccess({
					token: response.data.idToken,
					userId: response.data.localId,
					expiresIn: response.data.expiresIn
				});
				this.props.history.replace('/');
			})
			.catch(error => {
				const message =
					(error.response &&
						error.response.data &&
						error.response.data.error &&
						error.response.data.error.message) ||
					error.message ||
					'Authentication failed. Please try again.';
				this.setState({ loading: false, error: message });
			});
	};
	switchAuthHandler = () => {
		this.setState(prevstate => {
			return { isSignup: !prevstate.isSignup, error: null };
		});
	};
	formIsValid() {
		return Object.keys(this.state.controls).every(
			key => this.state.controls[key].valid
		);
	}
	render() {
		const formElementsArray = [];
		for (let key in this.state.controls) {
			formElementsArray.push({
				id: key,
				config: this.state.controls[key]
			});
		}

		const form = formElementsArray.map(formElement => (
			<Input
				key={formElement.id}
				elementType={formElement.config.elementType}
				elementConfig={formElement.config.elementConfig}
				value={formElement.config.value}
				invalid={!formElement.config.valid}
				shouldValidate={formElement.config.validation}
				touched={formElement.config.touched}
				changed={event => this.inputChangedHandler(event, formElement.id)}
			/>
		));
		let formSubmit = (
			<div>
				<h1>{this.state.isSignup ? 'SignUp' : 'SignIn'}</h1>
				<form onSubmit={this.submitHandler}>
					{form}
					<Button btnType="Success" disabled={!this.formIsValid()}>
						SUBMIT
					</Button>
				</form>
				<Button btnType="Danger" clicked={this.switchAuthHandler}>
					SWITCH TO {this.state.isSignup ? 'SIGNIN' : 'SIGNUP'}
				</Button>
			</div>
		);
		if (this.state.loading) {
			formSubmit = <Spinner />;
		}

		let errorMessage = null;
		if (this.state.error) {
			errorMessage = <p className={classes.Error}>{this.state.error}</p>;
		}

		return (
			<div className={classes.Auth}>
				{errorMessage}
				{formSubmit}
			</div>
		);
	}
}
export default Auth;
