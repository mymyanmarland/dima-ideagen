import React, { useState, useEffect, useRef } from 'react';
import { Howl } from 'howler';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { projectCategories, programmingLanguages, difficultyLevels } from './constants';
import { Brain, Download, Moon, Sun, Code, Cpu, Volume2, VolumeX } from 'lucide-react';
import Markdown from 'react-markdown';

// Sound Effects (Placeholder URLs - replace with local assets later)
const bgMusic = new Howl({
  src: ['https://assets.mixkit.co/active_storage/sfx/123/123.wav'], // Placeholder Piano
  loop: true,
  volume: 0.3
});

const successSfx = new Howl({
  src: ['https://assets.mixkit.co/active_storage/sfx/2000/2000.wav'], // Placeholder Water Drop
  volume: 0.5
});

function App() {
  // State
  const [theme, setTheme] = useState('light');
  const [apiKey, setApiKey] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(projectCategories[0]);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [difficulty, setDifficulty] = useState(difficultyLevels[0].id);
  const [outputLang, setOutputLang] = useState('Myanmar');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const resultRef = useRef(null);

  // Theme Toggle
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Sound Control
  useEffect(() => {
    if (isGenerating && soundEnabled) {
      // bgMusic.play(); // Commented out to prevent auto-play policy issues in browser initially
    } else {
      bgMusic.stop();
    }
  }, [isGenerating, soundEnabled]);

  const toggleLanguage = (lang) => {
    if (selectedLanguages.includes(lang)) {
      setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      alert('Please enter your OpenRouter API Key first!');
      return;
    }
    
    setIsGenerating(true);
    setResult(''); // Clear previous
    
    // Simulate generation for now (Replace with actual API call)
    // In real implementation, fetch OpenRouter here
    
    const prompt = `
      Act as a senior tech lead. Generate a unique project idea for:
      - Type: ${selectedCategory}
      - Languages: ${selectedLanguages.join(', ')}
      - Difficulty: ${difficulty}
      - Language: ${outputLang}
      
      Include:
      1. Project Name & Description
      2. Key Features (MVP & Advanced)
      3. Tech Stack & Libraries
      4. Step-by-Step Implementation Roadmap
      5. Hardware Specs (if applicable)
      6. Business/Learning Value
    `;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://dima-ideagen.com", 
          "X-Title": "DIMA IdeaGen",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": "openai/gpt-3.5-turbo", // Or user selected model
          "messages": [
            {"role": "system", "content": "You are DIMA AI, an expert coding project consultant."},
            {"role": "user", "content": prompt}
          ],
          "stream": true 
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        const parsedLines = lines
          .map(line => line.replace(/^data: /, '').trim())
          .filter(line => line !== '' && line !== '[DONE]')
          .map(line => JSON.parse(line));

        for (const parsedLine of parsedLines) {
          const { content } = parsedLine.choices[0].delta;
          if (content) {
            setResult(prev => prev + content);
          }
        }
      }
      
      if (soundEnabled) successSfx.play();

    } catch (error) {
      console.error("Error:", error);
      setResult("Error generating idea. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (format) => {
    if (!resultRef.current) return;

    if (format === 'jpg') {
      html2canvas(resultRef.current).then(canvas => {
        const link = document.createElement('a');
        link.download = 'dima-idea.jpg';
        link.href = canvas.toDataURL();
        link.click();
      });
    } else if (format === 'pdf') {
      const doc = new jsPDF();
      doc.text(result, 10, 10); // Basic text dump, needs better formatting for real app
      doc.save('dima-idea.pdf');
    }
  };

  return (
    <div className={`min-h-screen p-8 transition-colors duration-300 ${theme}`}>
      
      {/* Header */}
      <nav className="flex justify-between items-center mb-12 clay-card p-6">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg">
            <Brain className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            DIMA IdeaGen
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setSoundEnabled(!soundEnabled)} className="clay-button !p-3">
            {soundEnabled ? <Volume2 size={20}/> : <VolumeX size={20}/>}
          </button>
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="clay-button !p-3">
            {theme === 'light' ? <Moon size={20}/> : <Sun size={20}/>}
          </button>
        </div>
      </nav>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
        
        {/* Left Sidebar - Controls */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* API Key Section */}
          <div className="clay-card p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Code size={18}/> API Configuration
            </h3>
            <input 
              type="password" 
              placeholder="Enter OpenRouter API Key" 
              className="clay-input"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>

          {/* Project Config */}
          <div className="clay-card p-6 space-y-6">
            <div>
              <label className="block font-bold mb-2">Project Category</label>
              <select 
                className="clay-input"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {projectCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-2">Difficulty Level</label>
              <select 
                className="clay-input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {difficultyLevels.map(lvl => (
                  <option key={lvl.id} value={lvl.id}>{lvl.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-2">Output Language</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="lang" 
                    checked={outputLang === 'English'} 
                    onChange={() => setOutputLang('English')}
                  /> English
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="lang" 
                    checked={outputLang === 'Myanmar'} 
                    onChange={() => setOutputLang('Myanmar')}
                  /> Myanmar
                </label>
              </div>
            </div>

            <div>
              <label className="block font-bold mb-2">Tech Stack (Multiple)</label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
                {programmingLanguages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => toggleLanguage(lang)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-all ${
                      selectedLanguages.includes(lang)
                        ? 'bg-blue-500 text-white shadow-lg scale-105'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full clay-button bg-gradient-to-r from-blue-500 to-purple-600 text-white text-lg hover:brightness-110 ${isGenerating ? 'opacity-70 cursor-wait' : ''}`}
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <Cpu className="animate-spin"/> Generating Idea...
                </span>
              ) : '✨ Generate Project Idea'}
            </button>
          </div>
        </div>

        {/* Right Content - Result */}
        <div className="lg:col-span-8">
          <div className="clay-card p-8 min-h-[600px] relative">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                <div className="w-64 h-64 bg-blue-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6 animate-float">
                  <Brain size={80} className="text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Ready to Innovate?</h2>
                <p>Select your preferences and let AI spark your next big project!</p>
              </div>
            ) : (
              <>
                <div ref={resultRef} className="prose dark:prose-invert max-w-none p-4 rounded-lg bg-white/50 dark:bg-black/20">
                  <Markdown>{result}</Markdown>
                </div>
                
                {/* Floating Export Buttons */}
                <div className="absolute bottom-8 right-8 flex gap-3">
                  <button onClick={() => handleDownload('jpg')} className="clay-button bg-green-500 text-white !p-3 rounded-full" title="Save as JPG">
                    <Download size={20} /> JPG
                  </button>
                  <button onClick={() => handleDownload('pdf')} className="clay-button bg-red-500 text-white !p-3 rounded-full" title="Save as PDF">
                    <Download size={20} /> PDF
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default App
