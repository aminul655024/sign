document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form'); 

    if (form) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault(); 

            const loginData = {
                // HTML-এর ID অনুযায়ী এখানেও ID ব্যবহার করুন
                email: document.getElementById('login-email').value,
                password: document.getElementById('login-password').value
            };

            try {
                // নতুন লগ-ইন এন্ডপয়েন্ট ব্যবহার করা হচ্ছে
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(loginData),
                });

                const result = await response.json();

                if (response.ok) {
                    alert('Log In Successful! Welcome.' + result.user.username);
                    // সফল হলে ড্যাশবোর্ড বা অন্য পেজে নিয়ে যান
                    // window.location.href = '/dashboard.html'; 
                } else {
                    alert('Log In Failed: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Server Connection Error');
            }
        });
    }
});