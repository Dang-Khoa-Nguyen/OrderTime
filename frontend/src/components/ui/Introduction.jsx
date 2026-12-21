// Title and short description at the top of the simulator.
// ===== Components =====
// Shows the heading and tagline.
export default function Introduction() {
    return(
    <div className="h-20 mt-4">
        <h1 className="flex justify-center text-4xl font-grotesk text-gray-150 -mt-3 gap-2">
            Customer Ordering <div className="text-blue-500"> Simulation</div>
        </h1>
        <p className="text-sm text-gray-300 mt-5 mb-5">
            Improved your way to listen and face with customer in your life. 
        </p>
    </div>
    )
}