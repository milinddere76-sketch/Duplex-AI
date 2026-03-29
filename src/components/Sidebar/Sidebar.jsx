import React, { useContext, useState } from 'react';
import './Sidebar.css';
import { Context } from '../../context/Context';

const Sidebar = () => {
    const [extended, setExtended] = useState(false);
    const { onSent, prevPrompts, setRecentPrompt, newChat } = useContext(Context);

    const loadPrompt = async (prompt) => {
        setRecentPrompt(prompt);
        await onSent(prompt);
    }

    return (
        <div className={`sidebar ${extended ? "extended" : ""}`}>
            <div className="top">
                <span className="material-symbols-outlined menu" onClick={() => setExtended(!extended)}>
                    menu
                </span>
                
                <div onClick={() => newChat()} className="new-chat">
                    <span className="material-symbols-outlined">add</span>
                    {extended ? <p>New Chat</p> : null}
                </div>
                
                {extended ?
                    <div className="recent">
                        <p className="recent-title">Recent Activity</p>
                        {prevPrompts.map((item, index) => {
                            return (
                                <div onClick={() => loadPrompt(item)} className="recent-entry" key={index}>
                                    <span className="material-symbols-outlined">chat_bubble_outline</span>
                                    <p>{item.slice(0, 18)}...</p>
                                </div>
                            )
                        })}
                    </div>
                    : null
                }
            </div>
            
            <div className="bottom">
                <div className="bottom-item recent-entry">
                    <span className="material-symbols-outlined">extension</span>
                    {extended ? <p>Extensions</p> : null}
                </div>
                <div className="bottom-item recent-entry">
                    <span className="material-symbols-outlined">help_outline</span>
                    {extended ? <p>Help Center</p> : null}
                </div>
                <div className="bottom-item recent-entry">
                    <span className="material-symbols-outlined">history</span>
                    {extended ? <p>Activity Log</p> : null}
                </div>
            </div>
        </div>
    );
}

export default Sidebar;
