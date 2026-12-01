import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
//API
import { fetchApi } from '../loginApi/loginApi';

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            alert("Enter Username and Password");
            return;
        }

        const result = await fetchApi(username, password);
        if (result) {
            navigate(`/main/${result.payload}`);
        } else {
            alert("Login failed: check your username and password");
        }

        setUsername("");
        setPassword("");
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 flex items-center justify-center p-6">
            <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-2xl p-10">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-3xl shadow-lg mb-4" aria-hidden>⛽</div>
                    <h1 className="text-3xl font-bold text-gray-900">FuelDesk</h1>
                    <p className="text-gray-500 mt-1">Gas station POS · sign in to continue</p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col w-full gap-4">
                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white font-semibold rounded-xl py-3 hover:bg-blue-700 transition"
                    >
                        Sign in
                    </button>
                </form>
                <p className="text-xs text-gray-400 text-center mt-6">Manager approves pumps · Cashier dispenses and records sales</p>
            </div>
        </div>
    );
}

export default Login;
