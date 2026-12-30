// Which car stands in a given spot; always the same one. Kept apart from the
// models so that the world data never needs the renderer.
export const carAt=(x,z)=>['Urban_Car','Urban_Pickup','Urban_Car_B','Urban_Car_C','Urban_Pickup_B'][Math.abs(Math.round(x*7+z*13))%5];
