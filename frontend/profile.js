import api from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const profileInfo = document.getElementById('profileInfo');
    const adminPanelLink = document.getElementById('adminPanelLink');
    const logoutLink = document.getElementById('logoutLink');

    logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('access_token');
        window.location.href = 'index.html';
    });

    try {
        const response = await api.get('/user/me');
        if (response.ok) {
            const user = await response.json();
            profileInfo.innerHTML = `
                <div style="text-align: left; background: var(--input-bg); padding: 20px; border-radius: 12px; border: 1px solid var(--input-border);">
                    <p style="margin-bottom: 10px;"><strong>Username:</strong> ${user.username}</p>
                    <p style="margin-bottom: 10px;"><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Role:</strong> <span style="text-transform: capitalize; color: var(--primary);">${user.role}</span></p>
                </div>
            `;
            profileInfo.className = '';

            if (user.role === 'admin') {
                adminPanelLink.style.display = 'block';
            }
        } else {
            profileInfo.textContent = 'Failed to load profile info.';
            profileInfo.classList.add('error');
        }
    } catch (error) {
        console.error('Profile error:', error);
        profileInfo.textContent = 'Network error.';
        profileInfo.classList.add('error');
    }
});
