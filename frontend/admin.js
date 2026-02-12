import api from './api.js';

const productList = document.getElementById('adminProductList');
const productForm = document.getElementById('productForm');
const messageDiv = document.getElementById('message');
const formTitle = document.getElementById('formTitle');
const cancelBtn = document.getElementById('cancelBtn');

let isEditing = false;

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is admin
    try {
        const response = await api.get('/user/me');
        if (!response.ok) throw new Error();
        const user = await response.json();
        if (user.role !== 'admin') {
            window.location.href = 'index.html';
            return;
        }
    } catch {
        window.location.href = 'login.html';
        return;
    }

    loadProducts();
});

async function loadProducts() {
    try {
        const response = await api.get('/products/');
        const products = await response.json();
        renderProducts(products);
    } catch (err) {
        console.error(err);
    }
}

function renderProducts(products) {
    productList.innerHTML = products.map(p => `
        <tr>
            <td>
                <div style="font-weight: 500;">${p.name}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${p.catagory}</div>
            </td>
            <td>${p.stock}</td>
            <td style="color: var(--primary); font-weight: 600;">$${p.price}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-small btn-edit" onclick="editProduct(${JSON.stringify(p).replace(/"/g, '&quot;')})">Edit</button>
                    <button class="btn-small btn-delete" onclick="deleteProduct(${p.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    const formData = new FormData();
    formData.append('name', document.getElementById('name').value);
    formData.append('discription', document.getElementById('description').value);
    formData.append('price', document.getElementById('price').value);
    formData.append('stock', document.getElementById('stock').value);
    formData.append('catagory', document.getElementById('category').value);

    const imageFile = document.getElementById('image').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        let response;
        if (isEditing) {
            const id = document.getElementById('productId').value;
            response = await api.fetch(`/products/${id}`, {
                method: 'PUT',
                body: formData
            });
        } else {
            response = await api.fetch('/products/Product', {
                method: 'POST',
                body: formData
            });
        }

        if (response.ok) {
            messageDiv.textContent = 'Product saved successfully!';
            messageDiv.className = 'message success';
            resetForm();
            loadProducts();
        } else {
            const data = await response.json();
            messageDiv.textContent = data.detail || 'Failed to save product.';
            messageDiv.className = 'message error';
        }
    } catch (err) {
        console.error(err);
        messageDiv.textContent = 'Error saving product.';
        messageDiv.className = 'message error';
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Product';
    }
});

window.editProduct = (p) => {
    isEditing = true;
    formTitle.textContent = 'Edit Product';
    cancelBtn.style.display = 'block';

    document.getElementById('productId').value = p.id;
    document.getElementById('name').value = p.name;
    document.getElementById('description').value = p.discription;
    document.getElementById('price').value = p.price;
    document.getElementById('stock').value = p.stock;
    document.getElementById('category').value = p.catagory;

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    isEditing = false;
    formTitle.textContent = 'Add New Product';
    cancelBtn.style.display = 'none';
    productForm.reset();
    document.getElementById('productId').value = '';
}

window.deleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await api.delete(`/products/${id}`);
        if (response.ok) {
            loadProducts();
        }
    } catch (err) {
        console.error(err);
    }
};
