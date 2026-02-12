import api from './api.js';

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');
    const loginBtn = document.getElementById('loginBtn');

    messageDiv.textContent = '';
    messageDiv.className = 'message';
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing In...';

    try {
        const response = await api.post('/user/Login', {
            username: username,
            password: password
        });

        if (!response) return;

        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);

        if (response.ok) {
            messageDiv.textContent = 'Login successful! Redirecting...';
            messageDiv.classList.add('success');

            localStorage.setItem('access_token', data.acess_token);
            localStorage.setItem('token_type', data.token_type);

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            messageDiv.textContent = data.detail || 'Login failed. Please try again.';
            messageDiv.classList.add('error');
        }
    } catch (error) {
        console.error('Detailed Error:', error);
        messageDiv.textContent = 'Network error or Backend issue.';
        messageDiv.classList.add('error');
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In';
    }
});
