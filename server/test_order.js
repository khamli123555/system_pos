const fetch = require('node-fetch');

async function test() {
    try {
        console.log("Logging in as waiter1...");
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'waiter1', password: 'password123' })
        });
        const loginData = await loginRes.json();
        
        if (!loginData.token) {
            console.error("Login failed:", loginData);
            return;
        }
        
        console.log("Login success! Token:", loginData.token.substring(0, 10) + "...");
        
        console.log("Creating order...");
        const orderRes = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${loginData.token}`
            },
            body: JSON.stringify({
                items: [{ product_id: 1, quantity: 1, price: 10, name: 'Burger', existing: false }],
                table_number: '5',
                order_type: 'dine-in',
                status: 'SENT_TO_KITCHEN'
            })
        });
        
        const orderData = await orderRes.json();
        console.log("Order Creation Response Status:", orderRes.status);
        console.log("Order Data:", orderData);
        
    } catch (e) {
        console.error("Error:", e);
    }
}
test();
