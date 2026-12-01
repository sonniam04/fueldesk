import { useEffect, useState } from 'react';
//components
import Nav from '../../../components/main/navBar';
import Sidebar from '../../../components/main/sideBar';
import FuelTypeC from '../../../components/CashierComponents/fuelTypeC';
import NumberPad from '../../../components/CashierComponents/fuelDispenser';
//API
import { fetchGetData } from '../CashierApi/mainApi';
//Socket
import { socket } from '../../../socket';

function CashierPage() {
    const [Username, setUsername] = useState("");
    const [position, setPosition] = useState("");
    const [currentState, setCurrentState] = useState("");
    const user = { position, Username };
    const [FuelType, setFuelType] = useState("");
    useEffect(() => {
        //ย้ายไปหน้าจ่ายน้ำมัน
        socket.on('goto-interface', (data) => {
            setCurrentState("State");
            setFuelType(data.id)
        });
        const fetchData = async () => {
            const result = await fetchGetData();
            if (result) {
                setUsername(result.user.name);
                setPosition(result.user.position);
            }
        };
        fetchData();
        return () => {
            socket.off('goto-interface');
            socket.off('page-res'); 
        };
    }, []);

    return (
        <>
            <Sidebar {...user} />
            <Nav {...user} />
            <main className="ml-[250px] pt-16 min-h-screen bg-gray-50">
            {currentState === 'State' ? (<NumberPad FuelType={FuelType} />) : (<FuelTypeC />)}
            </main>
        </>
    );
}

export default CashierPage;
