function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-between p-6 font-sans">
      {/* Header */}
      <header className="max-w-md flex justify-between items-center py-4">
        <h1 className="font-bold text-slate-800">BioHacksly</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-md">
        <div className="relative mb-8">
          <div className="w-64 h-64 bg-white rounded-3xl shadow-xl overflow-hidden flex items-center justify-center border-4 border-white">
            <img
              src="/icons/web-app-manifest-512x512.png"
              alt="Hacksly the Troodon"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="absolute -bottom-4 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium shadow-lg">
            Привет, я Хаксли!
          </div>
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Твой ИИ-напарник в биохакинге
          </h2>
          <p className="text-slate-500 text-lg">
            Давай узнаем, как твой завтрак влияет на твою продуктивность сегодня.
          </p>
        </div>
      </main>

      {/* Footer / Auth Button */}
      <footer className="w-full max-w-md pb-8">
        <button
          className="w-full bg-white border border-slate-200 text-slate-700 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-sm active:scale-95 transition-transform"
          onClick={() => alert('Скоро: Авторизация через Google')}
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Войти через Google
        </button>
        <p className="text-center text-xs text-slate-400 mt-6 uppercase tracking-widest">
          Version 0.1.0 Beta
        </p>
      </footer>
    </div>
  );
}

export default App;