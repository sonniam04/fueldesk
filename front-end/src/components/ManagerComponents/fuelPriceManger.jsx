import { API_URL } from "../../config";
import { useState, useEffect } from "react";

function FuelPriceManager() {
    // State สำหรับเก็บราคาน้ำมัน
    const [gasohol95, setGasohol95] = useState(0);
    const [gasohol91, setGasohol91] = useState(0);
    const [e85, setE85] = useState(0);
    const [e20, setE20] = useState(0);
    const [refLoaded, setRefLoaded] = useState(false);

    // State ราคาที่ตั้งโดยปั๊ม
    const [rgasohol95, setRGasohol95] = useState(32.50);
    const [rgasohol91, setRGasohol91] = useState(30.00);
    const [re85, setRE85] = useState(20.00);
    const [re20, setRE20] = useState(25.50);

    // State สำหรับช่องกรอกราคา
    const [inputPrices, setInputPrices] = useState({
        gasohol95: rgasohol95,
        gasohol91: rgasohol91,
        gasoholE85: re85,
        gasoholE20: re20,
    });

    // ฟังก์ชันเปลี่ยนค่า input
    const handlePriceChange = (e, title) => {
        const newPrice = parseFloat(e.target.value);
        setInputPrices((prev) => ({ ...prev, [title]: newPrice }));
    };

    // ฟังก์ชันบันทึกข้อมูล
    const savePrice = async (title) => {
        const newPrice = inputPrices[title];
        try {
            const response = await fetch(`${API_URL}/apiUpdatePrice`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: title, price: newPrice }),
                credentials: "include",
            });

            const result = await response.json();
            if (response.ok) {
                alert(`บันทึก ${title} สำเร็จ!`);
                // อัปเดตค่าที่ปั๊มตั้ง
                switch (title) {
                    case "gasohol95": setRGasohol95(newPrice); break;
                    case "gasohol91": setRGasohol91(newPrice); break;
                    case "gasoholE85": setRE85(newPrice); break;
                    case "gasoholE20": setRE20(newPrice); break;
                    default: break;
                }
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Error: " + error.message);
        }
    };

    useEffect(() => {
        const fetchPrices = async () => {
            try {
                const response = await fetch(`${API_URL}/apiPrice`, { credentials: "include" });
                const result = await response.json();
                if (response.ok) {
                    setRGasohol95(result.gasohol95);
                    setRGasohol91(result.gasohol91);
                    setRE85(result.e85);
                    setRE20(result.e20);
                    setInputPrices({
                        gasohol95: result.gasohol95,
                        gasohol91: result.gasohol91,
                        gasoholE85: result.e85,
                        gasoholE20: result.e20,
                    });
                }
            } catch (error) {
                console.error("Error:", error);
            }

            try {
                const response = await fetch(`${API_URL}/apiPriceFuel`, { credentials: "include" });
                const result = await response.json();
                if (response.ok) {
                    setGasohol95(parseFloat(result.gasohol95));
                    setGasohol91(parseFloat(result.gasohol91));
                    setE85(parseFloat(result.E85));
                    setE20(parseFloat(result.E20));
                    setRefLoaded(true);
                }
            } catch (error) {
                console.error("Error:", error);
            }
        };

        fetchPrices();
    }, []);

    return (
        <div className="flex flex-col justify-center items-center mx-auto pt-20 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { name: "Gasohol 95", key: "gasohol95", price: gasohol95, rPrice: rgasohol95 },
                    { name: "Gasohol 91", key: "gasohol91", price: gasohol91, rPrice: rgasohol91 },
                    { name: "Gasohol E85", key: "gasoholE85", price: e85, rPrice: re85 },
                    { name: "Gasohol E20", key: "gasoholE20", price: e20, rPrice: re20 },
                ].map((fuel) => (
                    <div key={fuel.key} className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-md border border-gray-100 w-[380px]">
                        <h1 className="text-2xl font-bold mb-5">{fuel.name}</h1>

                        {/* แสดงราคาน้ำมันกลาง */}
                        <div className="mb-4">
                            <p className="text-lg">ราคากลาง ปตท. วันนี้: {refLoaded ? `฿${fuel.price.toFixed(2)}` : <span className="text-gray-400">ไม่สามารถดึงข้อมูลได้</span>}</p>
                        </div>

                        {/* แสดงราคาน้ำมันที่ปั๊มตั้ง */}
                        <div className="mb-4">
                            <p className="text-lg">ราคาที่ปั๊มตั้ง: <span className="font-bold text-blue-700">฿{fuel.rPrice.toFixed(2)}</span></p>
                        </div>

                        {/* ช่องกรอกราคา */}
                        <div className="mb-4 w-full">
                            <input
                                step="0.01"
                                type="number"
                                value={inputPrices[fuel.key]}
                                onChange={(e) => handlePriceChange(e, fuel.key)}
                                className="w-full p-3 border border-gray-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                                min={refLoaded ? fuel.price * 0.98 : undefined}
                                max={refLoaded ? fuel.price * 1.02 : undefined}
                            />
                            <p className="text-sm text-gray-500 mt-1">กรอกราคาใหม่ (ไม่เกิน 2% ของราคากลาง)</p>
                        </div>

                        {/* ปุ่มบันทึก */}
                        <button
                            onClick={() => savePrice(fuel.key)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition"
                        >
                            บันทึก
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default FuelPriceManager;
