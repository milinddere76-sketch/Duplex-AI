import React, { createContext, useState, useEffect, useRef } from 'react';
import { createLocalEngine } from '../lib/webllm';
import { supabase, checkSubscriptionStatus } from '../lib/supabase';

export const Context = createContext();

const ContextProvider = (props) => {
    const [input, setInput] = useState("");
    const [recentPrompt, setRecentPrompt] = useState("");
    const [prevPrompts, setPrevPrompts] = useState([]);
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resultData, setResultData] = useState("");
    
    // Duplex AI Local Intelligence + Admin States
    const [engine, setEngine] = useState("Duplex Local (Gemma)");
    const [image, setImage] = useState(null); 
    const [showSettings, setShowSettings] = useState(false);
    
    // Auth & Subscription States
    const [user, setUser] = useState(null);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);

    const [localEngine, setLocalEngine] = useState(null);
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [error, setError] = useState(null);

    // Admin God Mode (Override)
    const [masterKey, setMasterKey] = useState(localStorage.getItem("duplex_master_key") || "");

    useEffect(() => {
        // 1. Manage Master Admin State
        if (masterKey) {
            localStorage.setItem("duplex_master_key", masterKey);
            setEngine("Duplex Cloud (Master)");
        } else {
            localStorage.removeItem("duplex_master_key");
            setEngine("Duplex Local (Gemma)");
        }

        // 2. Initialize Auth Session
        const initAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                setUser(session.user);
                // Also check subscription status
                const subscribed = await checkSubscriptionStatus(session.user.id);
                setIsSubscribed(subscribed);
            }
            setAuthLoading(false);
        };

        initAuth();

        // 3. Listen for Auth Changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (session) {
                setUser(session.user);
                const subscribed = await checkSubscriptionStatus(session.user.id);
                setIsSubscribed(subscribed);
            } else {
                setUser(null);
                setIsSubscribed(false);
            }
        });

        return () => subscription.unsubscribe();

    }, [masterKey]);

    const delayPara = (index, nextWord) => {
        setTimeout(() => {
            setResultData(prev => prev + nextWord);
        }, 30 * index);
    };

    const initEngine = async () => {
        // Only initialize if master mode is on OR the user is subscribed
        if (masterKey || (user && isSubscribed)) {
            if (localEngine || isModelLoading) return;
            setIsModelLoading(true);
            setError(null);
            try {
                const instance = await createLocalEngine((progress) => {
                    setDownloadProgress(Math.round(progress));
                });
                setLocalEngine(instance);
                setIsModelLoading(false);
            } catch (err) {
                console.error(err);
                setError("WebGPU not supported. Use Admin Override or a modern browser.");
                setIsModelLoading(false);
            }
        } else {
             setError("Subscription Required. Please visit the Developer Portal to activate your plan.");
        }
    };

    const onSent = async (prompt) => {
        // Gatekeeper: Only allow if Admin OR Subscribed
        if (!masterKey && !isSubscribed) {
            setResultData("Subscription Required: Please log in or upgrade to access Duplex Local Intelligence.");
            return;
        }

        setResultData("");
        setLoading(true);
        setShowResult(true);
        
        const currentPrompt = prompt !== undefined ? prompt : input;
        
        if (prompt === undefined || prompt === "") {
            setPrevPrompts(prev => [...prev, currentPrompt]);
        }
        setRecentPrompt(currentPrompt);

        try {
            let response = "";
            
            if (masterKey) {
                // ADMIN GOD MODE: Direct Cloud Gemini Call
                const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${masterKey}`;
                const res = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ contents: [{ parts: [{ text: currentPrompt }] }] })
                });
                const data = await res.json();
                response = data.candidates[0].content.parts[0].text;
            } else {
                // REGULAR MODE: Local WebLLM
                if (!localEngine) await initEngine();
                const chunks = await localEngine.chat.completions.create({
                    messages: [{ role: "user", content: currentPrompt }],
                    stream: false
                });
                response = chunks.choices[0].message.content;
            }
            
            // Basic formatting logic for markdown-like bold and breaks
            let responseArray = response.split("**");
            let newResponse = "";
            for (let i = 0; i < responseArray.length; i++) {
                if (i === 0 || i % 2 !== 1) {
                    newResponse += responseArray[i];
                } else {
                    newResponse += "<b>" + responseArray[i] + "</b>";
                }
            }
            let newResponse2 = newResponse.split("\n").join("<br/>");
            let newResponseArray = newResponse2.split(" ");
            
            for (let i = 0; i < newResponseArray.length; i++) {
                const nextWord = newResponseArray[i];
                delayPara(i, nextWord + " ");
            }
        } catch (error) {
            setResultData(`Runtime Error: ${error.message}. Is your key valid or device WebGPU compatible?`);
        } finally {
            setLoading(false);
            setInput("");
            setImage(null);
        }
    };

    const contextValue = {
        prevPrompts,
        setPrevPrompts,
        onSent,
        setRecentPrompt,
        recentPrompt,
        showResult,
        loading,
        resultData,
        input,
        setInput,
        newChat: () => {
            setLoading(false);
            setShowResult(false);
            setImage(null);
        },
        engine,
        image,
        setImage,
        showSettings,
        setShowSettings,
        downloadProgress,
        isModelLoading,
        error,
        masterKey,
        setMasterKey,
        user,
        isSubscribed,
        authLoading
    };



    return (
        <Context.Provider value={contextValue}>
            {props.children}
        </Context.Provider>
    );
};

export default ContextProvider;

