import { useState, useEffect, createContext, useContext } from 'react';
import { clientApi } from '../api/client';
import { Category, MenuItem, Ingredient, Extra, CartItem } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  total: 0,
});

export const useCart = () => useContext(CartContext);

export default function ClientMenu() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  const [customization, setCustomization] = useState({
    notes: '',
    removed_ingredients: [] as string[],
    added_extras: [] as { name: string; price: number }[]
  });

  const addToCart = (item: CartItem) => {
    setCart([...cart, item]);
    setShowModal(false);
    setCustomization({ notes: '', removed_ingredients: [], added_extras: [] });
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => {
    const extrasTotal = item.added_extras.reduce((s, e) => s + e.price, 0);
    return sum + item.unit_price + extrasTotal;
  }, 0);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await clientApi.getCategories();
      setCategories(res.data);
      if (res.data.length > 0) {
        setSelectedCategory(res.data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openItem = async (item: MenuItem) => {
    try {
      const res = await clientApi.getMenuItem(item.id);
      setSelectedItem(res.data);
      setCustomization({
        notes: '',
        removed_ingredients: res.data.ingredients?.filter((i: Ingredient) => i.is_default).map((i: Ingredient) => i.name) || [],
        added_extras: []
      });
      setShowModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleIngredient = (name: string) => {
    setCustomization(prev => ({
      ...prev,
      removed_ingredients: prev.removed_ingredients.includes(name)
        ? prev.removed_ingredients.filter(i => i !== name)
        : [...prev.removed_ingredients, name]
    }));
  };

  const toggleExtra = (extra: Extra) => {
    setCustomization(prev => {
      const exists = prev.added_extras.find(e => e.name === extra.name);
      if (exists) {
        return {
          ...prev,
          added_extras: prev.added_extras.filter(e => e.name !== extra.name)
        };
      }
      return {
        ...prev,
        added_extras: [...prev.added_extras, { name: extra.name, price: extra.price }]
      };
    });
  };

  const handleAddToCart = () => {
    if (!selectedItem) return;
    addToCart({
      menu_item_id: selectedItem.id,
      name: selectedItem.name,
      unit_price: selectedItem.price,
      notes: customization.notes,
      removed_ingredients: customization.removed_ingredients,
      added_extras: customization.added_extras
    });
  };

  const placeOrder = async () => {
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
      setOrderPlaced(res.data.id);
      setCart([]);
      setShowCart(false);
    } catch (err) {
      console.error(err);
    }
  };

  const currentCategory = categories.find(c => c.id === selectedCategory);

  return (
    <CartContext.Provider value={{ cart, addToCart: () => {}, removeFromCart, clearCart, total }}>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-orange-600 text-white p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">orderTo - Kiosk</h1>
          <button
            onClick={() => setShowCart(true)}
            className="bg-white text-orange-600 px-4 py-2 rounded font-bold"
          >
            Cart ({cart.length})
          </button>
        </nav>

        {orderPlaced && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded text-center">
              <h2 className="text-2xl font-bold text-green-600 mb-4">Order Placed!</h2>
              <p className="text-lg">Order ID: {orderPlaced.slice(0, 8)}...</p>
              <p className="text-gray-600 mt-2">Your order is being prepared</p>
              <button
                onClick={() => setOrderPlaced(null)}
                className="mt-4 bg-orange-600 text-white px-6 py-2 rounded"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        <div className="flex">
          <div className="w-64 bg-white border-r p-4">
            <h2 className="font-bold mb-4">Categories</h2>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full text-left p-3 rounded mb-2 ${
                  selectedCategory === cat.id ? 'bg-orange-100 text-orange-700' : 'hover:bg-gray-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex-1 p-6">
            <h2 className="text-2xl font-bold mb-4">{currentCategory?.name}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {currentCategory?.items?.map(item => (
                <div
                  key={item.id}
                  onClick={() => openItem(item)}
                  className="bg-white rounded-lg shadow hover:shadow-lg cursor-pointer overflow-hidden"
                >
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} className="w-full h-32 object-cover" />
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-gray-600 text-sm line-clamp-2">{item.description}</p>
                    <p className="text-orange-600 font-bold mt-2">${item.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {showModal && selectedItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
            <div className="bg-white rounded-lg w-[500px] max-h-[90vh] overflow-y-auto">
              {selectedItem.image_url && (
                <img src={selectedItem.image_url} alt={selectedItem.name} className="w-full h-48 object-cover rounded-t-lg" />
              )}
              <div className="p-6">
                <h2 className="text-2xl font-bold">{selectedItem.name}</h2>
                <p className="text-gray-600 mb-4">{selectedItem.description}</p>
                <p className="text-xl font-bold text-orange-600 mb-4">${selectedItem.price}</p>

                {selectedItem.ingredients && selectedItem.ingredients.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-bold mb-2">Remove Ingredients</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.ingredients.map((ing: Ingredient) => (
                        <button
                          key={ing.id}
                          onClick={() => toggleIngredient(ing.name)}
                          className={`px-3 py-1 rounded border ${
                            customization.removed_ingredients.includes(ing.name)
                              ? 'bg-red-100 border-red-400 text-red-700'
                              : 'bg-gray-100 border-gray-300'
                          }`}
                        >
                          {ing.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedItem.extras && selectedItem.extras.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-bold mb-2">Add Extras</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.extras.map((extra: Extra) => (
                        <button
                          key={extra.id}
                          onClick={() => toggleExtra(extra)}
                          className={`px-3 py-1 rounded border ${
                            customization.added_extras.find(e => e.name === extra.name)
                              ? 'bg-green-100 border-green-400 text-green-700'
                              : 'bg-gray-100 border-gray-300'
                          }`}
                        >
                          {extra.name} (+${extra.price})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="font-bold mb-2">Notes</h3>
                  <textarea
                    value={customization.notes}
                    onChange={e => setCustomization({ ...customization, notes: e.target.value })}
                    placeholder="Special instructions..."
                    className="w-full p-2 border rounded"
                    rows={2}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-orange-600 text-white py-3 rounded font-bold"
                  >
                    Add to Cart - ${(selectedItem.price + customization.added_extras.reduce((s, e) => s + e.price, 0)).toFixed(2)}
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-300 px-4 py-3 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showCart && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-end z-40">
            <div className="bg-white w-[400px] h-full flex flex-col">
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">Your Cart</h2>
                <button onClick={() => setShowCart(false)} className="text-gray-500">X</button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {cart.length === 0 ? (
                  <p className="text-center text-gray-500">Cart is empty</p>
                ) : (
                  cart.map((item, idx) => (
                    <div key={idx} className="border-b py-3">
                      <div className="flex justify-between">
                        <span className="font-bold">{item.name}</span>
                        <span>${item.unit_price}</span>
                      </div>
                      {item.removed_ingredients.length > 0 && (
                        <p className="text-sm text-red-500">No: {item.removed_ingredients.join(', ')}</p>
                      )}
                      {item.added_extras.map((e, i) => (
                        <p key={i} className="text-sm text-green-600">+ {e.name} (+${e.price})</p>
                      ))}
                      {item.notes && <p className="text-sm text-gray-500">Note: {item.notes}</p>}
                      <button
                        onClick={() => removeFromCart(idx)}
                        className="text-red-500 text-sm mt-1"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 border-t">
                <div className="flex justify-between text-xl font-bold mb-4">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <button
                  onClick={placeOrder}
                  disabled={cart.length === 0}
                  className="w-full bg-green-600 text-white py-3 rounded font-bold disabled:bg-gray-300"
                >
                  Place Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </CartContext.Provider>
  );
}
