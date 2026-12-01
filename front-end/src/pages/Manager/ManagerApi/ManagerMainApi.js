import { API_URL } from "../../../config";
export const fetchGetData = async () => {
    try {
        const response = await fetch(`${API_URL}/main/Manager`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 'include' 
        });
        const data = await response.json();
        if (response.ok) {
            return data;
        } else {
            alert("Login Failed: " + data.message);
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Error: " + error.message);
    }
};