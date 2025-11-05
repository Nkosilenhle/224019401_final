import axios from 'axios';

// Fake Store API for deals
export const fetchDeals = async () => {
  const response = await axios.get('https://fakestoreapi.com/products');
  return response.data.slice(0, 10);
};

export const fetchWeather = async (city) => {
  const apiKey = 'YOUR_OPENWEATHER_API_KEY'; 
  const response = await axios.get(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  );
  return response.data;
};
