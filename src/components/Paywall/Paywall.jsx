import React, { useContext } from 'react';
import './Paywall.css';
import { Context } from '../../context/Context';
import { supabase } from '../../lib/supabase';

/**
 * Duplex AI Paywall & Landing Page
 * Shown to unauthenticated or non-subscribed users.
 */
const Paywall = () => {
    const { user, authLoading } = useContext(Context);

    const handleLogin = async () => {
        // Simple Magic Link or Google Login
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) alert(error.message);
    };

    if (authLoading) return <div className="paywall-loading">Initializing Duplex AI...</div>;

    return (
        <div className="paywall-container">
            <div className="paywall-hero">
                <h1>Duplex <span>AI</span></h1>
                <p className="subtitle">The Future of Local, Private Intelligence.</p>
                
                <div className="feature-grid">
                    <div className="feature-card">
                        <span className="material-symbols-outlined">security</span>
                        <h3>100% Private</h3>
                        <p>No servers. No data logging. Your chats stay on your local GPU.</p>
                    </div>
                    <div className="feature-card">
                        <span className="material-symbols-outlined">bolt</span>
                        <h3>Zero Latency</h3>
                        <p>Instant responses powered by your own hardware via WebGPU.</p>
                    </div>
                    <div className="feature-card">
                        <span className="material-symbols-outlined">key_off</span>
                        <h3>Zero Keys</h3>
                        <p>No API keys required. Just one-click access to the world's best models.</p>
                    </div>
                </div>

                <div className="cta-section">
                    {!user ? (
                        <div className="auth-box">
                            <h2>Get Started with Duplex AI</h2>
                            <p>Sign in to unlock your local intelligence engine.</p>
                            <button className="login-btn" onClick={handleLogin}>
                                <img src="https://www.google.com/favicon.ico" alt="google" />
                                Continue with Google
                            </button>
                        </div>
                    ) : (
                        <div className="subscription-box">
                            <h2>Activation Required</h2>
                            <p>Unlock unlimited access to Gemma-2b and Pro Cloud engines.</p>
                            <div className="pricing-cards">
                                <div className="tier-card">
                                    <h4>Monthly</h4>
                                    <p className="price">₹199<span>/mo</span></p>
                                    <button className="subscribe-btn">Unlock Now</button>
                                </div>
                                <div className="tier-card featured">
                                    <div className="badge">Most Popular</div>
                                    <h4>Yearly</h4>
                                    <p className="price">₹1999<span>/yr</span></p>
                                    <button className="subscribe-btn">Unlock Now</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <footer className="paywall-footer">
                <p>&copy; 2024 Duplex AI Platform. Premium Intelligence for Everyone.</p>
            </footer>
        </div>
    );
};

export default Paywall;
