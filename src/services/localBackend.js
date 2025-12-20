
// Mock Backend for Local Development
// This replicates the server logic using localStorage

const DELAY_MS = 800; // Simulate network delay

const STORAGE_KEYS = {
    USERS: 'tawsil_users',
    ORDERS: 'tawsil_orders',
    CURRENT_USER: 'tawsil_current_user'
};

// --- Helpers ---

const delay = () => new Promise(resolve => setTimeout(resolve, DELAY_MS));

const getStorage = (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
};

const setStorage = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Auth Services ---

export const mockLogin = async ({ phone, password }) => {
    await delay();
    const users = getStorage(STORAGE_KEYS.USERS);
    const user = users.find(u => u.phone === phone && u.password === password);

    if (!user) {
        throw new Error('رقم الهاتف أو كلمة المرور غير صحيحة');
    }

    // "Generate" token (just mocking it)
    const token = 'mock_token_' + generateId();

    return {
        message: 'تم تسجيل الدخول بنجاح',
        user: { ...user, password: '' }, // Don't return password
        token
    };
};

export const mockRegister = async ({ fullName, phone, password, role = 'customer' }) => {
    await delay();
    const users = getStorage(STORAGE_KEYS.USERS);

    if (users.find(u => u.phone === phone)) {
        throw new Error('رقم الهاتف مسجل مسبقاً');
    }

    const newUser = {
        id: generateId(),
        fullName,
        phone,
        password, // storing plain text locally for simple mock
        role
    };

    users.push(newUser);
    setStorage(STORAGE_KEYS.USERS, users);

    const token = 'mock_token_' + generateId();

    return {
        message: 'تم إنشاء الحساب بنجاح',
        user: { ...newUser, password: '' },
        token
    };
};

// --- Order Services ---

// --- Order Services ---

export const mockCreateOrder = async (orderData, user) => {
    await delay();
    const orders = getStorage(STORAGE_KEYS.ORDERS);

    const newOrder = {
        id: generateId(),
        customerId: user.id,
        serviceType: orderData.serviceType,
        description: orderData.description,
        pickup: orderData.pickup,
        dropoff: orderData.dropoff,
        price: 250, // Store as 'price' to match frontend expectation directly
        priceDzd: 250, // Keep this for consistency if needed
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    setStorage(STORAGE_KEYS.ORDERS, orders);

    return {
        message: 'تم إنشاء الطلب بنجاح',
        order: newOrder
    };
};

export const mockGetOrders = async (user) => {
    await delay();
    const orders = getStorage(STORAGE_KEYS.ORDERS);

    // Default to customer role if missing
    const role = user.role || 'customer';

    // Filter based on role
    if (role === 'customer') {
        return {
            orders: orders.filter(o => o.customerId === user.id).reverse()
        };
    } else if (role === 'driver') {
        // Drivers see assigned orders or pending
        return {
            orders: orders.filter(o => o.driverId === user.id || o.status === 'pending').reverse()
        };
    }

    return { orders: [] };
};

export const mockGetOrderById = async (id) => {
    await delay();
    const orders = getStorage(STORAGE_KEYS.ORDERS);
    const order = orders.find(o => o.id === id);

    if (!order) {
        throw new Error('الطلب غير موجود');
    }

    return order;
};

// --- Main Handler ---

export const handleMockApi = async (endpoint, options = {}) => {
    console.log('MOCK API CALL:', endpoint, options);

    // Default method to GET if not defined
    const method = options.method || 'GET';

    try {
        // Auth routes
        if (endpoint === '/auth/login' && method === 'POST') {
            const body = JSON.parse(options.body);
            return await mockLogin(body);
        }

        if (endpoint === '/auth/register' && method === 'POST') {
            const body = JSON.parse(options.body);
            return await mockRegister(body);
        }

        // Orders routes
        if (endpoint === '/orders' && method === 'POST') {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) throw new Error('Unauthorized');
            const body = JSON.parse(options.body);
            return await mockCreateOrder(body, user);
        }

        if (endpoint === '/orders' && method === 'GET') {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) throw new Error('Unauthorized');
            return await mockGetOrders(user);
        }

        // Get single order (Regex match for /orders/ID)
        const orderMatch = endpoint.match(/^\/orders\/([^/]+)$/);
        if (orderMatch && method === 'GET') {
            // endpoint matches /orders/some-id
            const orderId = orderMatch[1];
            return await mockGetOrderById(orderId);
        }



        // Default error
        throw new Error(`Mock endpoint not implemented: ${endpoint} [${method}]`);

    } catch (err) {
        console.error("Mock API Error", err);
        throw err; // Propagate to App.jsx to be caught there
    }
};
