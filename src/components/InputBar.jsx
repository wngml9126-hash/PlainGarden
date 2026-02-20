import React, { useState } from 'react';
import { motion } from 'framer-motion';

const InputBar = ({ onEmotionChange }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        // Pass the raw text to the parent (App.jsx)
        // The parent's handler (addTree) expects the text to create a tree.
        if (onEmotionChange) {
            onEmotionChange(text);
        }

        setText('');
    };

    return (
        <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            onSubmit={handleSubmit}
            style={{
                position: 'fixed',
                bottom: '80px',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                zIndex: 20
            }}
        >
            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="이 아름다운 섬에 어떤 이야기를 심을까요?"
                style={{
                    width: '320px',
                    backgroundColor: 'rgba(255, 255, 255, 0.4)', // Light Glass
                    border: '1px solid rgba(255, 255, 255, 0.6)',
                    borderRadius: '50px',
                    padding: '12px 24px',
                    textAlign: 'center',
                    fontSize: '15px',
                    fontFamily: 'inherit',
                    color: '#333',
                    outline: 'none',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                }}
                autoFocus
            />
        </motion.form>
    );
};

export default InputBar;
