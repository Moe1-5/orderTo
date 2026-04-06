import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientApi } from '../api/client';
import { useCart } from './ClientMenu';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart, total } = useCart();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/');
    }
  }, [cart, navigate]);

  const handlePlaceOrder = async () => {
    try {
      const orderData = {
        items: cart.map(item => ({
          menu_item_id: item.menu_item_id,
          unit_price: item.unit_price,
          notes: item.notes,
          removed_ingredients: item.removed_ingredients,
          added_extras: item.added_extras
        }))
      };
      const res = await clientApi.createOrder(orderData);
      setOrderId(res.data.id);
      clearCart();
    } catch (err) {
      console.error(err);
    }
  };

  if (orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h1 className="text-3xl font-bold text-green-600 mb-4">Order Placed!</h1>
          <p className="text-lg">Order ID: {orderId.slice(0, 8)}...</p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 bg-orange-600 text-white px-6 py-2 rounded"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="bg-white rounded shadow p-6">
        <h2 className="font-bold mb-4">Order Summary</h2>
        {cart.map((item, idx) => (
          <div key={idx} className="border-b py-2">
            <div className="flex justify-between">
              <span>{item.name}</span>
              <span>${item.unit_price}</span>
            </div>
          </div>
        ))}
        <div className="flex justify-between text-xl font-bold mt-4">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <button
          onClick={handlePlaceOrder}
          className="w-full bg-green-600 text-white py-3 rounded mt-6"
        >
          Place Order
        </button>
      </div>
    </div>
  );
}
