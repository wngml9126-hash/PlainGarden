import React from 'react';
import { motion } from 'framer-motion';

const Leaf = ({ index, angle, distance, delay, text }) => {
    // Simple leaf shape using border-radius
    // Randomize a bit based on index to look organic
    const isEven = index % 2 === 0;

    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
                type: "spring",
                stiffness: 100,
                damping: 10,
                delay: 0.1, // Slight delay for smoother appearance
                duration: 0.8
            }}
            style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(${distance}px)`,
                transformOrigin: '50% 50%', // Rotate around center, but translate out
                zIndex: 1,
                pointerEvents: 'none', // Allow clicking through? Or maybe hover effect later
            }}
        >
            {/* The Leaf Shape */}
            <div style={{
                position: 'relative',
                // transform: `rotate(${isEven ? 45 : -45}deg)`, // Additional rotation for the leaf itself
                transform: `rotate(90deg)`, // Point outward
            }}>
                <div style={{
                    width: '16px',
                    height: '32px',
                    backgroundColor: '#7CB342', // Organic green
                    borderRadius: '0 50% 0 50%',
                    opacity: 0.8,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {/* Minimal stem line */}
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: '1px',
                        height: '10px',
                        backgroundColor: '#558B2F',
                        transformOrigin: 'bottom left',
                        transform: 'rotate(45deg)'
                    }} />
                </div>

                {/* Optional: Show text on hover or make it subtle? 
                For now, let's keep it purely visual as per "minimal" request, 
                maybe show text in a tooltip if hovered, but user asked for "leaves" 
                to form a tree/flower. Text might clutter it. 
                I will store text but only display the leaf visually. 
            */}
            </div>
        </motion.div>
    );
};

export default Leaf;
