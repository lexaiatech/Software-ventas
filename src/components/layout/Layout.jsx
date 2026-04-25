import Sidebar from "./Sidebar"

export default function Layout({ activeView, onNavigate, children }) {
  return (
    <div className="flex min-h-screen bg-[#F2F0EB]">
      <Sidebar activeView={activeView} onNavigate={onNavigate} />
      <main className="flex-1 ml-64 flex flex-col min-h-screen overflow-x-hidden">
        {children}
      </main>
    </div>
  )
}
