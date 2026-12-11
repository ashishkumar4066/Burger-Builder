import React, { Component } from 'react';
import axios from '../../axios';

import Order from '../../components/Order/Order';
import Spinner from '../../components/UI/Spinner/Spinner';

class Orders extends Component {
	state = {
		orders: [],
		loading: true,
		error: null
	};

	componentDidMount() {
		this.fetchOrders();
	}

	componentDidUpdate(prevProps) {
		// The token arrives from App after login, which can happen while this
		// component is already mounted.
		if (prevProps.token !== this.props.token) {
			this.fetchOrders();
		}
	}

	fetchOrders() {
		if (!this.props.token) {
			this.setState({ orders: [], loading: false, error: null });
			return;
		}

		this.setState({ loading: true, error: null });
		// Firebase Realtime Database takes the ID token as the ?auth= query param.
		axios
			.get('/orders.json?auth=' + this.props.token)
			.then(res => {
				const fetchedOrders = [];
				for (let key in res.data) {
					fetchedOrders.push({ ...res.data[key], id: key });
				}
				this.setState({ orders: fetchedOrders, loading: false });
			})
			.catch(error => {
				this.setState({
					loading: false,
					error: error.message || 'Could not load your orders.'
				});
			});
	}

	render() {
		if (!this.props.token) {
			return <p style={{ textAlign: 'center' }}>Please sign in to see your orders.</p>;
		}

		if (this.state.loading) {
			return <Spinner />;
		}

		if (this.state.error) {
			return <p style={{ textAlign: 'center' }}>{this.state.error}</p>;
		}

		if (this.state.orders.length === 0) {
			return <p style={{ textAlign: 'center' }}>You have no orders yet.</p>;
		}

		return (
			<div>
				{this.state.orders.map(order => (
					<Order
						key={order.id}
						ingredients={order.ingredients}
						price={+order.price} // orders coming from database are string so it needs to be converted
					/>
				))}
			</div>
		);
	}
}
export default Orders;
