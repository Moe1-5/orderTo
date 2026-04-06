import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ownerApi } from '../api/client';
import { useAuth } from '../App';
import { Category, MenuItem } from '../types';

export default function OwnerDashboard() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', display_order: 0 });
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    price: 0,
    image_url: '',
    is_available: true,
    category_id: '',
    ingredients: [] as { name: string; is_default: boolean }[],
    extras: [] as { name: string; price: number }[]
  });
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (id) {
      loadMenuItem(id);
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [catRes, itemRes] = await Promise.all([
        ownerApi.getCategories(),
        ownerApi.getMenuItems()
      ]);
      setCategories(catRes.data);
      setMenuItems(itemRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadMenuItem = async (itemId: string) => {
    try {
      const res = await ownerApi.getMenuItem(itemId);
      setEditingItem(res.data);
      setItemForm({
        name: res.data.name,
        description: res.data.description || '',
        price: res.data.price,
        image_url: res.data.image_url || '',
        is_available: res.data.is_available,
        category_id: res.data.category_id,
        ingredients: res.data.ingredients?.map((i: any) => ({ name: i.name, is_default: i.is_default })) || [],
        extras: res.data.extras?.map((e: any) => ({ name: e.name, price: e.price })) || []
      });
      setShowItemModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCategory = async () => {
    try {
      if (editingCategory) {
        await ownerApi.updateCategory(editingCategory.id, categoryForm);
      } else {
        await ownerApi.createCategory(categoryForm);
      }
      setShowCategoryModal(false);
      setEditingCategory(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await ownerApi.deleteCategory(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveItem = async () => {
    try {
      if (editingItem) {
        await ownerApi.updateMenuItem(editingItem.id, itemForm);
      } else {
        await ownerApi.createMenuItem(itemForm);
      }
      setShowItemModal(false);
      setEditingItem(null);
      navigate('/owner');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    try {
      await ownerApi.deleteMenuItem(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const addIngredient = () => {
    setItemForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { name: '', is_default: true }]
    }));
  };

  const updateIngredient = (idx: number, field: string, value: any) => {
    setItemForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) => 
        i === idx ? { ...ing, [field]: value } : ing
      )
    }));
  };

  const removeIngredient = (idx: number) => {
    setItemForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== idx)
    }));
  };

  const addExtra = () => {
    setItemForm(prev => ({
      ...prev,
      extras: [...prev.extras, { name: '', price: 0 }]
    }));
  };

  const updateExtra = (idx: number, field: string, value: any) => {
    setItemForm(prev => ({
      ...prev,
      extras: prev.extras.map((ext, i) => 
        i === idx ? { ...ext, [field]: value } : ext
      )
    }));
  };

  const removeExtra = (idx: number) => {
    setItemForm(prev => ({
      ...prev,
      extras: prev.extras.filter((_, i) => i !== idx)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Owner Dashboard</h1>
        <button onClick={logout} className="bg-red-500 px-4 py-2 rounded">Logout</button>
      </nav>

      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Categories</h2>
          <button
            onClick={() => {
              setEditingCategory(null);
              setCategoryForm({ name: '', display_order: categories.length });
              setShowCategoryModal(true);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Add Category
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {categories.map(cat => (
            <div key={cat.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
              <span className="font-medium">{cat.name}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingCategory(cat);
                    setCategoryForm({ name: cat.name, display_order: cat.display_order });
                    setShowCategoryModal(true);
                  }}
                  className="text-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Menu Items</h2>
          <button
            onClick={() => {
              setEditingItem(null);
              setItemForm({
                name: '',
                description: '',
                price: 0,
                image_url: '',
                is_available: true,
                category_id: categories[0]?.id || '',
                ingredients: [],
                extras: []
              });
              setShowItemModal(true);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Add Menu Item
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {menuItems.map(item => (
            <div key={item.id} className="bg-white p-4 rounded shadow">
              {item.image_url && (
                <img src={item.image_url} alt={item.name} className="w-full h-32 object-cover mb-2 rounded" />
              )}
              <h3 className="font-bold">{item.name}</h3>
              <p className="text-gray-600">${item.price}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => navigate(`/owner/menu/${item.id}`)}
                  className="text-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteItem(item.id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-xl font-bold mb-4">
              {editingCategory ? 'Edit Category' : 'Add Category'}
            </h3>
            <input
              type="text"
              placeholder="Category name"
              value={categoryForm.name}
              onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            />
            <input
              type="number"
              placeholder="Display order"
              value={categoryForm.display_order}
              onChange={e => setCategoryForm({ ...categoryForm, display_order: Number(e.target.value) })}
              className="w-full p-2 border rounded mb-4"
            />
            <div className="flex gap-2">
              <button onClick={handleSaveCategory} className="bg-blue-600 text-white px-4 py-2 rounded">
                Save
              </button>
              <button onClick={() => setShowCategoryModal(false)} className="bg-gray-300 px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showItemModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center overflow-auto">
          <div className="bg-white p-6 rounded w-[500px] max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
            </h3>
            <input
              type="text"
              placeholder="Item name"
              value={itemForm.name}
              onChange={e => setItemForm({ ...itemForm, name: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            />
            <textarea
              placeholder="Description"
              value={itemForm.description}
              onChange={e => setItemForm({ ...itemForm, description: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            />
            <input
              type="number"
              placeholder="Price"
              value={itemForm.price}
              onChange={e => setItemForm({ ...itemForm, price: Number(e.target.value) })}
              className="w-full p-2 border rounded mb-2"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={itemForm.image_url}
              onChange={e => setItemForm({ ...itemForm, image_url: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            />
            <select
              value={itemForm.category_id}
              onChange={e => setItemForm({ ...itemForm, category_id: e.target.value })}
              className="w-full p-2 border rounded mb-2"
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={itemForm.is_available}
                onChange={e => setItemForm({ ...itemForm, is_available: e.target.checked })}
              />
              Available
            </label>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold">Ingredients</h4>
                <button onClick={addIngredient} className="text-blue-600 text-sm">+ Add</button>
              </div>
              {itemForm.ingredients.map((ing, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={ing.name}
                    onChange={e => updateIngredient(idx, 'name', e.target.value)}
                    className="flex-1 p-2 border rounded"
                  />
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={ing.is_default}
                      onChange={e => updateIngredient(idx, 'is_default', e.target.checked)}
                    />
                    Default
                  </label>
                  <button onClick={() => removeIngredient(idx)} className="text-red-600">X</button>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold">Extras</h4>
                <button onClick={addExtra} className="text-blue-600 text-sm">+ Add</button>
              </div>
              {itemForm.extras.map((ext, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={ext.name}
                    onChange={e => updateExtra(idx, 'name', e.target.value)}
                    className="flex-1 p-2 border rounded"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={ext.price}
                    onChange={e => updateExtra(idx, 'price', Number(e.target.value))}
                    className="w-20 p-2 border rounded"
                  />
                  <button onClick={() => removeExtra(idx)} className="text-red-600">X</button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button onClick={handleSaveItem} className="bg-blue-600 text-white px-4 py-2 rounded">
                Save
              </button>
              <button onClick={() => {
                setShowItemModal(false);
                navigate('/owner');
              }} className="bg-gray-300 px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
