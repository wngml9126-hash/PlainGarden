import React, { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import SkyWorld from './components/SkyWorld';
import FloatingIsland from './components/FloatingIsland';
import InputBar from './components/InputBar';
import { motion, AnimatePresence } from 'framer-motion';
import { Axe, Sun, Cloud, CloudRain, MapPin, Loader2 } from 'lucide-react';

function App() {
  const [trees, setTrees] = useState([]);
  const [selectedTree, setSelectedTree] = useState(null);
  const [isAxeMode, setIsAxeMode] = useState(false);
  const [weather, setWeather] = useState('cloudy');
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [weatherInfo, setWeatherInfo] = useState(null); // { location, temp, time }
  const hasFetchedInitialWeather = React.useRef(false);

  // Load trees from localStorage
  useEffect(() => {
    const savedTrees = localStorage.getItem('sky-island-trees');
    if (savedTrees) {
      setTrees(JSON.parse(savedTrees));
    }
  }, []);

  // Save trees to localStorage
  useEffect(() => {
    localStorage.setItem('sky-island-trees', JSON.stringify(trees));
  }, [trees]);

  // Update time every minute if showing weather info
  useEffect(() => {
    if (!weatherInfo) return;

    const interval = setInterval(() => {
      setWeatherInfo(prev => prev ? ({ ...prev, time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) }) : null);
    }, 60000);

    return () => clearInterval(interval);
  }, [weatherInfo]);

  // Auto-fetch weather on page load (silent mode - no alerts)
  useEffect(() => {
    if (hasFetchedInitialWeather.current) return;
    hasFetchedInitialWeather.current = true;
    fetchRealTimeWeather(true); // silent = true
  }, []);

  const addTree = (text) => {
    const index = trees.length;
    // Phyllotaxis Algorithm
    const c = 0.8;
    const angleIncrement = 137.5 * (Math.PI / 180);

    const angle = index * angleIncrement;
    const r = c * Math.sqrt(index + 1);

    const x = r * Math.cos(angle) + (Math.random() - 0.5) * 0.5;
    const z = r * Math.sin(angle) + (Math.random() - 0.5) * 0.5;

    const newTree = {
      id: Date.now(),
      text: text.text || text,
      x,
      z,
      createdAt: new Date().toLocaleDateString()
    };

    setTrees(prev => [...prev, newTree]);
  };

  const deleteTree = (id) => {
    setTrees(prev => prev.filter(tree => tree.id !== id));
    setSelectedTree(null);
  };

  const handleTreeClick = (tree) => {
    if (isAxeMode) {
      // Direct Delete
      deleteTree(tree.id);
    } else {
      // View Message
      setSelectedTree(tree);
    }
  };

  const fetchRealTimeWeather = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) alert("브라우저가 위치 정보를 지원하지 않습니다.");
      return;
    }

    setIsLoadingWeather(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // 1. Fetch Weather
          const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
          const weatherData = await weatherRes.json();

          // 2. Fetch Location Name (Reverse Geocoding)
          const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=ko`);
          const geoData = await geoRes.json();

          // Weather Logic
          const code = weatherData.current_weather.weathercode;
          const temp = weatherData.current_weather.temperature;
          let newWeather = 'cloudy';

          if (code <= 1) newWeather = 'sunny';
          else if (code <= 48) newWeather = 'cloudy';
          else newWeather = 'rainy';

          setWeather(newWeather);

          // Location Logic
          // prioritized: Locality > City > PrincipalSubdivision > CountryName
          const locationName = geoData.locality || geoData.city || geoData.principalSubdivision || "알 수 없는 위치";

          setWeatherInfo({
            location: locationName,
            temp: temp,
            time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
          });

        } catch (error) {
          console.error("Failed to fetch weather/location:", error);
          if (!silent) alert("날씨 정보를 가져오는데 실패했습니다.");
        } finally {
          setIsLoadingWeather(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        if (!silent) alert("위치 정보를 가져올 수 없습니다.");
        setIsLoadingWeather(false);
      }
    );
  };

  const handleManualWeatherChange = (mode) => {
    setWeather(mode);
    setWeatherInfo(null); // Hide info panel when manually changing weather to avoid confusion
  };

  // Custom Axe Cursor (Small & Thin)
  const axeCursor = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='10' fill='black' opacity='0.05'/><path d='m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9' fill='white' stroke='black' /><path d='M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z' fill='white' stroke='black' /></svg>") 12 12, auto`;

  return (
    <div className="App" style={{
      width: '100vw',
      height: '100vh',
      position: 'relative',
      cursor: isAxeMode ? axeCursor : 'auto'
    }}>

      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 4, 10], fov: 50 }} shadows onPointerMissed={() => setSelectedTree(null)}>
        {/* Fog: Sunny = Very little fog (clear), Cloudy = Standard, Rainy = Dense/Dark */}
        <fog attach="fog" args={[
          weather === 'rainy' ? '#555555' : '#FFFFFF',
          weather === 'sunny' ? 30 : 5, // Near
          weather === 'sunny' ? 100 : 40 // Far
        ]} />

        <Suspense fallback={null}>
          <SkyWorld weather={weather} />
          <FloatingIsland
            trees={trees}
            onTreeClick={handleTreeClick}
            isAxeMode={isAxeMode}
          />
        </Suspense>

        <OrbitControls
          enablePan={false}
          maxPolarAngle={Math.PI / 2 - 0.1}
          minDistance={4}
          maxDistance={20}
          autoRotate={!selectedTree}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* UI Overlay: Input (Hide in Axe Mode) */}
      {!isAxeMode && <InputBar onEmotionChange={(val) => addTree(val)} />}

      {/* UI Overlay: Title */}
      <div style={{
        position: 'absolute',
        top: '40px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: weather === 'rainy' ? '#ccc' : '#555',
        letterSpacing: '3px',
        fontSize: '14px',
        fontWeight: '500',
        pointerEvents: 'none',
        textTransform: 'uppercase'
      }}>
        Sky Island Garden
      </div>

      {/* UI Overlay: Weather Controls */}
      <div style={{
        position: 'absolute',
        top: '40px',
        left: '40px',
        display: 'flex',
        flexDirection: 'column', // Stack controls and info
        gap: '10px',
        zIndex: 30
      }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          {/* Real-time Weather Sync Button */}
          <button
            onClick={fetchRealTimeWeather}
            disabled={isLoadingWeather}
            style={{
              width: '40px', height: '40px', borderRadius: '50%', border: 'none',
              backgroundColor: 'rgba(255,255,255,0.9)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              marginRight: '10px'
            }}
            title="현재 위치 날씨 동기화"
          >
            {isLoadingWeather ? (
              <Loader2 size={18} color="#555" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <MapPin size={18} color="#FF5722" />
            )}
          </button>

          <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>

          <button
            onClick={() => handleManualWeatherChange('sunny')}
            style={{
              width: '40px', height: '40px', borderRadius: '50%', border: 'none',
              backgroundColor: weather === 'sunny' ? '#FFD700' : 'rgba(255,255,255,0.8)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}
            title="Sunny"
          >
            <Sun size={20} color={weather === 'sunny' ? 'white' : '#555'} />
          </button>
          <button
            onClick={() => handleManualWeatherChange('cloudy')}
            style={{
              width: '40px', height: '40px', borderRadius: '50%', border: 'none',
              backgroundColor: weather === 'cloudy' ? '#90A4AE' : 'rgba(255,255,255,0.8)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}
            title="Cloudy"
          >
            <Cloud size={20} color={weather === 'cloudy' ? 'white' : '#555'} />
          </button>
          <button
            onClick={() => handleManualWeatherChange('rainy')}
            style={{
              width: '40px', height: '40px', borderRadius: '50%', border: 'none',
              backgroundColor: weather === 'rainy' ? '#5C6BC0' : 'rgba(255,255,255,0.8)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}
            title="Rainy"
          >
            <CloudRain size={20} color={weather === 'rainy' ? 'white' : '#555'} />
          </button>
        </div>

        {/* Weather Info Panel */}
        <AnimatePresence>
          {weatherInfo && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(5px)',
                padding: '12px 16px',
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                fontSize: '13px',
                color: '#444',
                pointerEvents: 'none',
                marginTop: '5px'
              }}
            >
              <div style={{ fontWeight: '600', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={12} /> {weatherInfo.location}
              </div>
              <div style={{ display: 'flex', gap: '8px', color: '#666' }}>
                <span>{weatherInfo.temp}°C</span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>{weatherInfo.time}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* UI Overlay: Axe Mode Toggle Button */}
      <button
        onClick={() => setIsAxeMode(!isAxeMode)}
        style={{
          position: 'absolute',
          top: '40px',
          right: '40px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: 'none',
          backgroundColor: isAxeMode ? '#FF5252' : 'white',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          zIndex: 30
        }}
        title={isAxeMode ? "베어내기 모드 끄기" : "베어내기 모드 켜기"}
      >
        <Axe size={20} color={isAxeMode ? 'white' : '#555'} />
      </button>

      {/* Axe Mode Indicator */}
      {isAxeMode && (
        <div style={{
          position: 'absolute',
          top: '100px',
          right: '40px',
          backgroundColor: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '8px',
          fontSize: '12px',
          zIndex: 30,
          pointerEvents: 'none'
        }}>
          나무를 클릭해 베어내세요
        </div>
      )}


      {/* Modal */}
      <AnimatePresence>
        {selectedTree && !isAxeMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              padding: '30px',
              borderRadius: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
              maxWidth: '400px',
              width: '80%',
              textAlign: 'center',
              zIndex: 100
            }}
          >
            <div style={{ fontSize: '12px', color: '#888', marginBottom: '10px' }}>
              {selectedTree.createdAt}의 기억
            </div>
            <div style={{ fontSize: '18px', color: '#333', lineHeight: '1.6', fontWeight: '400', marginBottom: '20px' }}>
              "{selectedTree.text}"
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                onClick={() => setSelectedTree(null)}
                style={{
                  padding: '8px 20px',
                  border: '1px solid #ddd',
                  background: 'white',
                  color: '#555',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                닫기
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
