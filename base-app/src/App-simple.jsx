import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          ERP Platform Test
        </h1>
        <p className="text-gray-600 mb-4">
          Platform is loading successfully!
        </p>
        
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500">Counter test:</p>
            <button 
              onClick={() => setCount(count + 1)}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Count: {count}
            </button>
          </div>
          
          <div className="space-y-2">
            <p className="font-medium">Quick Links:</p>
            <div className="space-x-2">
              <a 
                href="/login" 
                className="inline-block px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
              >
                Login
              </a>
              <a 
                href="/dashboard" 
                className="inline-block px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600"
              >
                Dashboard
              </a>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 rounded">
            <p className="text-xs text-gray-500">
              Status: ✅ React components loading<br/>
              Status: ✅ CSS styles working<br/>
              Status: ✅ JavaScript events working
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;