function Nav({ position, Username }) {
    return (
        <header className="fixed top-0 left-[250px] right-0 h-16 z-10 bg-white/90 backdrop-blur border-b border-gray-200 flex items-center justify-end px-8">
            <div className="flex items-center gap-3">
                <div className="text-right leading-tight">
                    <p className="font-semibold text-gray-800">{Username}</p>
                    <p className="text-xs text-gray-500">{position}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                    {Username ? Username.charAt(0) : "?"}
                </div>
            </div>
        </header>
    )
}
export default Nav
