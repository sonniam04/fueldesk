import { useState, useEffect } from "react";
import { socket } from "../../socket";

const MENU = {
    Cashier: ["Fuel Dispenser"],
    Manager: ["Fuel Dispenser", "Sale Report", "Set Price Fuel", "Fuel Stock"],
};

function Sidebar({ position }) {
    const menuItems = MENU[position] ?? [];
    const [stateModel, setStateModel] = useState("Fuel Dispenser");

    // keep the highlighted item in sync with the page the server confirms
    useEffect(() => {
        const onPage = (data) => setStateModel(data.current);
        socket.on("page-res", onPage);
        return () => socket.off("page-res", onPage);
    }, []);

    const changePage = (item) => socket.emit("changePage", { current: item });

    return (
        <aside className="w-[250px] h-full bg-gradient-to-b from-blue-600 to-blue-800 fixed top-0 left-0 z-20 shadow-xl">
            <div className="h-16 flex items-center gap-2 px-6 text-white border-b border-white/10">
                <span className="text-2xl" aria-hidden>⛽</span>
                <span className="text-xl font-bold tracking-wide">FuelDesk</span>
            </div>
            <nav className="mt-4 px-4 flex flex-col gap-1">
                {menuItems.map((item) => (
                    <button
                        key={item}
                        className={`w-full text-left text-white px-4 py-3 rounded-xl transition ${stateModel === item ? "bg-white/20 font-semibold" : "hover:bg-white/10"}`}
                        onClick={() => changePage(item)}
                    >
                        {item}
                    </button>
                ))}
            </nav>
            <p className="absolute bottom-4 left-6 text-xs text-blue-200">Signed in as {position}</p>
        </aside>
    );
}

export default Sidebar;
