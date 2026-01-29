import { Github, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-white mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600" />
              <span className="text-xl font-bold">EduTask AI</span>
            </div>
            <p className="text-gray-600">AI-Powered Learning Platform</p>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <p className="font-medium">Developed for</p>
              <p className="text-gray-600">House of Edtech Assignment</p>
            </div>
            
            <div className="flex space-x-4">
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Github className="h-6 w-6" />
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Linkedin className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} Developed By Samay Dhawale</p>
          <p className="mt-2">
            House of Edtech Fullstack Developer assignment.
          </p>
        </div>
      </div>
    </footer>
  );
}