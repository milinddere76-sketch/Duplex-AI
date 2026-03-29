import React, { useContext, useRef } from 'react';
import './Main.css';
import { Context } from '../../context/Context';
import Dashboard from '../Dashboard/Dashboard';
import Paywall from '../Paywall/Paywall';

const Main = () => {
    const { 
        onSent, recentPrompt, showResult, loading, resultData, setInput, input,
        engine, image, setImage, showSettings, setShowSettings,
        isModelLoading, downloadProgress, error,
        masterKey, isSubscribed, authLoading, user
    } = useContext(Context);

    const [showDashboard, setShowDashboard] = React.useState(false);
    const fileInputRef = useRef(null);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && (input || image)) {
            onSent();
        }
    }

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage({
                    data: reader.result.split(',')[1],
                    mimeType: file.type,
                    preview: reader.result
                });
            };
            reader.readAsDataURL(file);
        }
    }

    const [isListening, setIsListening] = React.useState(false);

    const toggleListening = () => {
        setIsListening(!isListening);
        // In a real app, this would trigger Web Speech API
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text.replace(/<[^>]*>/g, ''));
        alert("Response copied to clipboard!");
    };

    // 1. Show Loading while Auth Init
    if (authLoading) {
        return <div className="loader-init">Duplex AI: Checking Session...</div>;
    }

    // 2. Show Paywall if not Admin OR Subscribed
    if (!masterKey && !isSubscribed) {
        return <Paywall />;
    }

    return (
        <div className="main">
            <div className="nav">
                <p className="logo">Duplex <span>AI</span></p>
                <div className="nav-right">
                    <span className="material-symbols-outlined settings-toggle" onClick={() => setShowSettings(!showSettings)}>
                        settings
                    </span>
                    <div className="user-icon-placeholder" onClick={() => setShowDashboard(true)}>
                        <img src={user?.user_metadata?.avatar_url || "https://www.google.com/favicon.ico"} alt="user" className="avatar-img" />
                    </div>
                </div>
            </div>


            {isModelLoading && (
                <div className="model-loading-overlay">
                    <div className="loading-card">
                        <div className="loader-spiral"></div>
                        <h3>Syncing Intelligence</h3>
                        <p>Downloading Gemma-2b ({downloadProgress}%)</p>
                        <div className="progress-bar-container">
                            <div className="progress-bar-fill" style={{ width: `${downloadProgress}%` }}></div>
                        </div>
                        <p className="hint">This 1.4GB one-time sync enables 100% private, keyless chat.</p>
                    </div>
                </div>
            )}

            {error && (
                <div className="model-loading-overlay">
                    <div className="loading-card error">
                        <span className="material-symbols-outlined error-icon">warning</span>
                        <h3>Compatibility Error</h3>
                        <p>{error}</p>
                        <button className="close-btn" onClick={() => window.location.reload()}>Retry</button>
                    </div>
                </div>
            )}

            {showDashboard && <Dashboard onClose={() => setShowDashboard(false)} />}

            {showSettings && (
                <div className="settings-modal" onClick={() => setShowSettings(false)}>
                    <div className="settings-content" onClick={e => e.stopPropagation()}>
                        <h3>Internal Settings</h3>
                        <div className="settings-group">
                            <label>AI Engine</label>
                            <div className="engine-info">
                                <strong>{engine}</strong>
                                <p className="hint">Running natively on your GPU via WebGPU.</p>
                            </div>
                        </div>
                        <div className="settings-group">
                            <label>Privacy Mode</label>
                            <p className="hint">100% Keyless. Conversations stay on your device.</p>
                        </div>
                        <button className="pro-upgrade-btn" onClick={() => {setShowSettings(false); setShowDashboard(true);}}>Developer Portal</button>
                        <button className="close-btn" onClick={() => setShowSettings(false)}>Close</button>
                    </div>
                </div>
            )}


            <div className="main-container">

                {!showResult ? (
                    <>
                        <div className="greet">
                            <p><span>Hello, Developer.</span></p>
                            <p>Duplex AI is ready for your next big idea.</p>
                        </div>
                        <div className="cards">
                            <div className="card" onClick={() => setInput("Build a full stack app with React and Node")}>
                                <p>Build a full stack app with React and Node</p>
                                <span className="material-symbols-outlined">terminal</span>
                            </div>
                            <div className="card" onClick={() => setInput("Explain quantum computing in simple terms")}>
                                <p>Explain quantum computing in simple terms</p>
                                <span className="material-symbols-outlined">science</span>
                            </div>
                            <div className="card" onClick={() => setInput("Write a professional email for a job application")}>
                                <p>Write a professional email for a job application</p>
                                <span className="material-symbols-outlined">mail</span>
                            </div>
                            <div className="card" onClick={() => setInput("Debug this React performance issue")}>
                                <p>Debug this React performance issue</p>
                                <span className="material-symbols-outlined">bug_report</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="result">
                        <div className="result-title">
                            <span className="material-symbols-outlined user-avatar">person</span>
                            <p>{recentPrompt}</p>
                        </div>
                        <div className="result-data">
                            <div className="engine-badge">{engine}</div>
                            {loading ? (
                                <div className="loader">
                                    <hr /><hr /><hr />
                                </div>
                            ) : (
                                <div className="response-container">
                                    <p dangerouslySetInnerHTML={{ __html: resultData }}></p>
                                    <div className="action-bar">
                                        <span className="material-symbols-outlined" onClick={() => copyToClipboard(resultData)}>content_copy</span>
                                        <span className="material-symbols-outlined">thumb_up</span>
                                        <span className="material-symbols-outlined">thumb_down</span>
                                        <span className="material-symbols-outlined">share</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="main-bottom">
                    <div className="input-wrapper">
                        {image && (
                            <div className="image-preview">
                                <img src={image.preview} alt="upload preview" />
                                <span className="material-symbols-outlined close-img" onClick={() => setImage(null)}>close</span>
                            </div>
                        )}
                        <div className="search-box">
                            <input 
                                onChange={(e) => setInput(e.target.value)} 
                                value={input} 
                                type="text" 
                                placeholder="Message Duplex AI..." 
                                onKeyDown={handleKeyDown}
                            />
                            <div className="input-actions">
                                <input 
                                    type="file" 
                                    hidden 
                                    ref={fileInputRef} 
                                    accept="image/*" 
                                    onChange={handleImageUpload} 
                                />
                                <span className="material-symbols-outlined" onClick={() => fileInputRef.current.click()}>add_photo_alternate</span>
                                <span className={`material-symbols-outlined ${isListening ? "listening" : ""}`} onClick={toggleListening}>mic</span>
                                {(input || image) && !loading && (
                                    <span className="material-symbols-outlined send-icon" onClick={() => onSent()}>send</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <p className="bottom-info">
                        Duplex AI can make mistakes. Check important info.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Main;
