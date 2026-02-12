import api from './api.js';

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');
    const registerBtn = document.getElementById('registerBtn');

    messageDiv.textContent = '';
    messageDiv.className = 'message';
    registerBtn.disabled = true;
    registerBtn.textContent = 'Creating Account...';

    try {
        const response = await api.post('/user/register_user', {
            username: username,
            email: email,
            password: password
        });

        const data = await response.json();

        if (response.ok) {
            messageDiv.textContent = 'Registration successful! Redirecting to login...';
            messageDiv.classList.add('success');

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            messageDiv.textContent = data.detail || 'Registration failed.';
            messageDiv.classList.add('error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        messageDiv.textContent = 'Network error. Please try again.';
        messageDiv.classList.add('error');
    } finally {
        registerBtn.disabled = false;
        registerBtn.textContent = 'Create Account';
    }
});
