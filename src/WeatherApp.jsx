import { useState } from 'react';
import './WeatherApp.css';

const WeatherApp = () => {
    const [weather, setWeather] = useState(null);
    const [location, setLocation] = useState('');
    const [error, setError] = useState('');

    const getLiveWeather = () => {
        // Clear previous data
        setWeather(null);
        setLocation('');
        setError('');

        if (!navigator.geolocation) {
            setError("Geolocation not supported");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                // Fetch weather
                fetchWeather(lat, lon);

                // Fetch location name (optional)
                fetch(
                    `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&count=1`
                )
                    .then(res => res.json())
                    .then(data => {
                        if (data.results && data.results.length > 0) {
                            const city = data.results[0].name;
                            const country = data.results[0].countryCode; // or country
                            setLocation(`📍 ${city}, ${country}`);
                        } else {
                            setLocation('📍 Your Location');
                        }
                    })
                    .catch(() => {
                        setLocation('📍 Your Location');
                    });
            },
            () => setError("Please allow location access")
        );
    };

    const fetchWeather = (lat, lon) => {
        fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        )
            .then(res => res.json())
            .then(data => {
                if (data.current_weather) {
                    setWeather({
                        temperature: data.current_weather.temperature,
                        windspeed: data.current_weather.windspeed
                    });
                } else {
                    setError("Weather data unavailable");
                }
            })
            .catch(() => setError("Weather data failed"));
    };

    return (
        <div className="weather-box">
            <h2>🌤️ Weather App</h2>

            <button className="weather-button" onClick={getLiveWeather}>
                📍 Live Location Weather
            </button>

            <div className="info">
                {location && <p>{location}</p>}
                {weather && (
                    <>
                        <p>🌡️ Temperature: {weather.temperature} °C</p>
                        <p>💨 Wind Speed: {weather.windspeed} km/h</p>
                    </>
                )}
            </div>

            {error && <p className="error">{error}</p>}
        </div>
    );
};

export default WeatherApp;
