import React, { useContext } from 'react';
import './Dashboard.css';
import { Context } from '../../context/Context';
import { supabase } from '../../lib/supabase';

const Dashboard = ({ onClose }) => {
    const { masterKey, setMasterKey, user, isSubscribed } = useContext(Context);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        onClose();
        window.location.reload();
    };

    const handlePayment = (amount, planName) => {
        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY || "rzp_test_placeholder",
            amount: amount * 100, // Amount in paise
            currency: "INR",
            name: "Duplex AI",
            description: `${planName} Subscription`,
            image: "https://www.google.com/favicon.ico",
            handler: async (response) => {
                // In a real app, verify this on the server
                // For this demo, we'll manually update the profile
                const { error } = await supabase
                    .from('profiles')
                    .update({ is_subscribed: true })
                    .eq('id', user.id);
                
                if (error) {
                    alert("Payment succeeded but subscription activation failed. Please contact support.");
                } else {
                    alert(`Welcome to ${planName}! Your subscription is now active.`);
                    window.location.reload();
                }
            },
            prefill: {
                name: user?.user_metadata?.full_name,
                email: user?.email
            },
            theme: {
                color: "#4b90ff"
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    return (
        <div className="dashboard-overlay" onClick={onClose}>
            <div className="dashboard-content" onClick={e => e.stopPropagation()}>
                <div className="dashboard-header">
                    <h2>Duplex AI <span>Developer Portal</span></h2>
                    <div className="header-actions">
                        <button className="signout-btn" onClick={handleSignOut}>Sign Out</button>
                        <span className="material-symbols-outlined close-icon" onClick={onClose}>close</span>
                    </div>
                </div>
                
                <div className="dashboard-stats">
                    <div className="stat-card">
                        <h3>Current Plan</h3>
                        <p className={`plan-name ${isSubscribed ? "active" : ""}`}>
                            {masterKey ? "God Mode (Admin)" : (isSubscribed ? "Pro Internal" : "Free Tier")}
                        </p>
                        {!isSubscribed && !masterKey && <p className="hint">Upgrade to unlock Local AI</p>}
                    </div>
                    <div className="stat-card">
                        <h3>Account</h3>
                        <p className="user-email">{user?.email}</p>
                    </div>
                </div>

                <div className="pricing-grid">
                    <h3>{isSubscribed ? "Subscription Management" : "Pricing Plans"}</h3>
                    <div className="plans">
                        <div className={`plan-option ${isSubscribed ? "disabled" : ""}`}>
                            <h4>Monthly</h4>
                            <p className="price">₹199<span>/mo</span></p>
                            <ul>
                                <li>Unlimited Local Chat</li>
                                <li>Pro Features Enabled</li>
                                <li>WebGPU Acceleration</li>
                            </ul>
                            <button 
                                className="buy-btn" 
                                onClick={() => handlePayment(199, "Monthly")}
                                disabled={isSubscribed || masterKey}
                            >
                                {isSubscribed ? "Current Plan" : "Get Started"}
                            </button>
                        </div>
                        <div className={`plan-option featured ${isSubscribed ? "disabled" : ""}`}>
                            <div className="badge">Best Value</div>
                            <h4>Yearly</h4>
                            <p className="price">₹1999<span>/yr</span></p>
                            <ul>
                                <li>Everything in Monthly</li>
                                <li>Priority Support</li>
                                <li>Cloud Model Fallback</li>
                            </ul>
                            <button 
                                className="buy-btn" 
                                onClick={() => handlePayment(1999, "Yearly")}
                                disabled={isSubscribed || masterKey}
                            >
                                {isSubscribed ? "Current Plan" : "Get Started"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="admin-override-section">
                    <h3>Admin God Mode</h3>
                    <p className="hint">Enter your Master Gemini Key to override all paywalls.</p>
                    <input 
                        type="password" 
                        placeholder="Enter Master Key..." 
                        value={masterKey}
                        onChange={(e) => setMasterKey(e.target.value)}
                        className="admin-input"
                    />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;


