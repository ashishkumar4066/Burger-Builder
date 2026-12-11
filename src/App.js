import React, { Component } from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';

import Layout from './components/Layout/Layout';
import BurgerBuilder from './containers/BurgerBuilder/BurgerBuilder';
import Checkout from './containers/Checkout/Checkout';
import Orders from './containers/Orders/Orders';
import Auth from './containers/Auth/Auth';

class App extends Component {
	// App owns the auth state so that every route can read it. Auth only
	// reports a successful login upwards; it no longer keeps its own copy.
	state = {
		token: null,
		userId: null
	};

	componentWillUnmount() {
		clearTimeout(this.logoutTimeout);
	}

	authSuccessHandler = ({ token, userId, expiresIn }) => {
		// expiresIn arrives from Firebase as a string in seconds.
		clearTimeout(this.logoutTimeout);
		this.logoutTimeout = setTimeout(
			this.logoutHandler,
			Number(expiresIn) * 1000
		);
		this.setState({ token: token, userId: userId });
	};

	logoutHandler = () => {
		clearTimeout(this.logoutTimeout);
		this.setState({ token: null, userId: null });
	};

	render() {
		return (
			<div>
				<BrowserRouter>
					<Layout>
						<Switch>
							<Route
								path="/checkout"
								render={props => (
									<Checkout {...props} token={this.state.token} />
								)}
							/>
							<Route
								path="/orders"
								render={props => (
									<Orders {...props} token={this.state.token} />
								)}
							/>
							<Route
								path="/auth"
								render={props => (
									<Auth
										{...props}
										onAuthSuccess={this.authSuccessHandler}
									/>
								)}
							/>
							<Route path="/" exact component={BurgerBuilder} />
						</Switch>
					</Layout>
				</BrowserRouter>
			</div>
		);
	}
}

export default App;
