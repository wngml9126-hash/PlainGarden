import React from 'react';
import { motion } from 'framer-motion';

const Seed = () => {
    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#4A5568', // Dark grey seed color
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
                boxShadow: '0 0 10px rgba(0,0,0,0.1)'
            }}
        />
    );
};

export default Seed;
