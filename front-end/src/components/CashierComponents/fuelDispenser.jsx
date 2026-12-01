import { API_URL } from "../../config";
import { useState, useRef, useEffect } from "react";

const FUEL_NAMES = {
    gasohol95: "Gasohol 95",
    gasohol91: "Gasohol 91",
    gasoholE20: "Gasohol E20",
    gasoholE85: "Gasohol E85",
};

function NumberPad({ FuelType }) {
    const [input, setInput] = useState("0");
    const [price, setPrice] = useState(0);
    const [fuelAmount, setFuelAmount] = useState(0);
    const [intervalId, setIntervalId] = useState(null);
    const startTime = useRef(null);
    const fuelRate = 0.2;
    const [fuelPrice,setFuelPrice] = useState(35);
    const [paymentMethod, setPaymentMethod] = useState("Cash");
    const [typeFuel, setTypeFuel] = useState(FuelType);

    // ฟังก์ชันสำหรับรีเซ็ตข้อมูลทั้งหมด
    const handleReset = () => {
        setPrice(0);
        setInput("0");
        setFuelAmount(0);
    };

    // ฟังก์ชันสำหรับกดตัวเลข
    const handleNumberClick = (number) => {
        setInput((prev) => prev === "0" ? number.toString() : prev + number);
    };

    // ฟังก์ชันสำหรับลบตัวเลข
    const handleBackspace = () => {
        setInput((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
    };
    useEffect(() => {
        setTypeFuel(FuelType);
    }, [FuelType]);
    useEffect(() => {
        const fetchPrices = async () => {
            try {
                const response = await fetch(`${API_URL}/apiPrice`, { credentials: "include" });
                const result = await response.json();
                if (response.ok) {
                    switch (FuelType) {
                        case "gasohol95":
                            setFuelPrice(result.gasohol95);
                            break;
                        case "gasohol91":
                            setFuelPrice(result.gasohol91);
                            break;
                        case "gasoholE85":
                            setFuelPrice(result.e85);
                            break;
                        case "gasoholE20":
                            setFuelPrice(result.e20);
                            break;
                        default:
                            console.warn("Unknown fuel type:", FuelType);
                    }
                }
                
            } catch (error) {
                console.error("Error:", error);
            }
        };

        fetchPrices();
    }, []);

    // ฟังก์ชันสำหรับตกลง
    const handleSubmit = () => {
        const data = {
            typeFuel,
            price: parseFloat(price.toFixed(2)), // แปลงกลับเป็นตัวเลข
            fuelAmount: parseFloat(fuelAmount.toFixed(2)), // แปลงกลับเป็นตัวเลข
            paymentMethod,
            transactionDate: new Date()
        };
        // ฟังก์ชันเพื่อส่งข้อมูลไปยังเซิร์ฟเวอร์
        const fetchGetData = async () => {
            try {
                const response = await fetch(`${API_URL}/apiFinance`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ data }),
                    credentials: 'include',
                });

                const result = await response.json();

                if (response.ok) {
                    // การตอบกลับจากเซิร์ฟเวอร์สำเร็จ
                    alert("Data submitted successfully");
                } else {
                    // ถ้ามีข้อผิดพลาดจากเซิร์ฟเวอร์
                    alert("Error: " + result.message + "1");
                }
            } catch (error) {
                // จัดการข้อผิดพลาดในกรณีที่การเชื่อมต่อไม่สำเร็จ
                console.error("Error:", error);
                alert("Error: " + error.message);
            }
        };

        fetchGetData();
        handleReset(); // รีเซ็ตข้อมูลหลังจากส่ง
    };

    // ฟังก์ชันเริ่มการจ่ายน้ำมัน
    const startRefuel = () => {
        if (input === '0') {
            startRefuelUnlimited();
        } else {
            startRefuelLimited();
        }
    };

    // ฟังก์ชันเริ่มการจ่ายน้ำมันแบบไม่จำกัด
    const startRefuelUnlimited = () => {
        startTime.current = Date.now();
        const id = setInterval(() => {
            const elapsedTime = (Date.now() - startTime.current) / 1000;
            const refueledAmount = elapsedTime * fuelRate;

            setFuelAmount(refueledAmount);
            setInput((refueledAmount * fuelPrice).toFixed(2).toString());
            setPrice(refueledAmount * fuelPrice);
        }, 100);
        setIntervalId(id);
    };

    // ฟังก์ชันเริ่มการจ่ายน้ำมันแบบจำกัด
    const startRefuelLimited = () => {
        startTime.current = Date.now();
        const targetAmount = parseFloat(input) / fuelPrice;

        const id = setInterval(() => {
            const elapsedTime = (Date.now() - startTime.current) / 1000;
            const refueledAmount = elapsedTime * fuelRate;

            if (refueledAmount >= targetAmount) {
                setFuelAmount(targetAmount);
                setPrice(targetAmount * fuelPrice);
                clearInterval(id);
            } else {
                setFuelAmount(refueledAmount);
                setPrice(refueledAmount * fuelPrice);
            }
        }, 100);

        setIntervalId(id);
    };

    // ฟังก์ชันหยุดการจ่ายน้ำมัน
    const stopRefuel = () => {
        if (intervalId) {
            clearInterval(intervalId); // หยุดการอัปเดตเมื่อปล่อยปุ่ม
        }
        startTime.current = null;
    };


    return (
        <div className="flex flex-col justify-center items-center mx-auto pt-10 p-6">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-[380px]">
            <div className="flex items-baseline justify-between mb-5">
                <h2 className="text-xl font-bold text-gray-800">{FUEL_NAMES[typeFuel] ?? typeFuel}</h2>
                <span className="text-sm text-gray-500">฿{Number(fuelPrice).toFixed(2)} / L</span>
            </div>
            <div className="w-full mb-3">
                <label className="text-xs font-medium text-gray-500">Amount (฿)</label>
                <input
                    type="text"
                    value={parseFloat(input).toFixed(2)}
                    readOnly
                    className="w-full p-4 text-right text-2xl font-mono border border-gray-300 rounded-xl bg-gray-50"
                />
            </div>
            <div className="w-full mb-5">
                <label className="text-xs font-medium text-gray-500">Dispensed (litres)</label>
                <input
                    type="text"
                    value={fuelAmount.toFixed(2)} // แสดงจำนวนทศนิยม 2 ตำแหน่ง
                    readOnly
                    className="w-full p-4 text-right text-2xl font-mono border border-gray-300 rounded-xl bg-gray-50"
                />
            </div>

            <div className="grid grid-cols-3 gap-3">
                {[...Array(9)].map((_, i) => (
                    <button
                        key={i}
                        onClick={() => handleNumberClick(i + 1)}
                        className="p-4 bg-gray-200 rounded-lg text-xl hover:bg-gray-300 transition"
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    onClick={() => handleNumberClick(0)}
                    className="p-4 bg-gray-200 rounded-lg text-xl hover:bg-gray-300 transition"
                >
                    0
                </button>
                <button
                    onClick={handleBackspace}
                    className="p-4 bg-red-500 text-white rounded-lg text-xl hover:bg-red-600 transition"
                >
                    ลบ
                </button>
                <button
                    onClick={handleSubmit}
                    className="p-4 bg-green-500 text-white rounded-lg text-xl hover:bg-green-600 transition"
                >
                    ตกลง
                </button>
                <button
                    onClick={handleReset}
                    className="p-4 bg-gray-500 text-white rounded-lg text-xl hover:bg-gray-600 transition"
                >
                    reset
                </button>
                <button
                    onMouseDown={startRefuel} // เริ่มการจ่ายน้ำมันเมื่อกดปุ่ม
                    onMouseUp={stopRefuel} // หยุดการจ่ายน้ำมันเมื่อปล่อยปุ่ม
                    onMouseLeave={stopRefuel} // หยุดการจ่ายน้ำมันเมื่อเมาส์ออกจากปุ่ม
                    className="p-4 bg-blue-500 text-white rounded-lg text-xl hover:bg-blue-600 transition"
                >
                    จ่ายน้ำมัน
                </button>
            </div>

            <div className="mt-5">
                <label htmlFor="paymentMethod" className="text-xs font-medium text-gray-500">Payment method</label>
                <select
                    name="paymentMethod"
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full mt-1 p-3 border border-gray-300 rounded-xl bg-white"
                >
                    <option value="Cash">Cash</option>
                    <option value="Banking">Banking</option>
                    <option value="CreditCard">Credit Card</option>
                </select>
            </div>

            {/* แสดงปริมาณน้ำมันที่จ่าย */}
            {fuelAmount > 0 && (
                <div className="mt-5 p-4 rounded-xl bg-blue-50 text-blue-900">
                    <p>น้ำมันที่จ่ายไป: <b>{fuelAmount.toFixed(2)}</b> ลิตร</p>
                    <p>ราคา: <b>{price.toFixed(2)}</b> บาท</p>
                </div>
            )}
          </div>
        </div>
    );
}

export default NumberPad;
