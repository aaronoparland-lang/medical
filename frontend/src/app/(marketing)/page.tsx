'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Users,
  Award,
  Clock,
  ArrowRight,
  Stethoscope,
  Brain,
  Heart,
  Activity,
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="text-center">
          <div className="flex items-center space-x-4 mb-6">
            <Stethoscope className="h-12 w-12 text-white animate-pulse" />
            <Brain className="h-12 w-12 text-white/80 animate-pulse delay-100" />
            <Heart className="h-12 w-12 text-white/60 animate-pulse delay-200" />
            <Activity className="h-12 w-12 text-white/40 animate-pulse delay-300" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            Loading MedTrack Hub
            <span className="animate-pulse">...</span>
          </h1>
          <p className="mt-2 text-blue-100">Your medical education journey begins here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/20 to-indigo-700/20 backdrop-blur-sm"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                Transform Your Medical Education with
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-200 mt-2">
                  AI-Powered Learning
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-blue-100 mb-8 leading-relaxed max-w-2xl">
                Experience the future of medical education with our AI-powered platform. 
                Personalized learning paths, real-time analytics, and expert guidance to 
                accelerate your medical career.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/auth/register"
                  className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all transform hover:scale-105 flex items-center justify-center shadow-lg"
                >
                  Start Free Trial
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
                <Link
                  href="#features"
                  className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all transform hover:scale-105 backdrop-blur-sm"
                >
                  Explore Features
                </Link>
              </div>
            </div>
            <div className="relative mt-8 lg:mt-0">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/20">
                <div className="grid grid-cols-2 gap-4 sm:gap-6">
                  <div className="bg-white/10 p-3 sm:p-4 rounded-lg">
                    <Users className="h-6 w-6 sm:h-8 sm:w-8 text-blue-200 mb-2" />
                    <h3 className="text-base sm:text-lg font-semibold mb-1">10,000+</h3>
                    <p className="text-sm sm:text-base text-blue-100">Active Students</p>
                  </div>
                  <div className="bg-white/10 p-3 sm:p-4 rounded-lg">
                    <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-200 mb-2" />
                    <h3 className="text-base sm:text-lg font-semibold mb-1">500+</h3>
                    <p className="text-sm sm:text-base text-blue-100">Courses</p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-lg">
                    <Award className="h-8 w-8 text-blue-200 mb-2" />
                    <h3 className="text-lg font-semibold mb-1">95%</h3>
                    <p className="text-blue-100">Success Rate</p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-lg">
                    <Clock className="h-8 w-8 text-blue-200 mb-2" />
                    <h3 className="text-lg font-semibold mb-1">24/7</h3>
                    <p className="text-blue-100">Support</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose MedTrack Hub?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform combines cutting-edge technology with proven educational methods to help
              you excel in your medical career.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <Brain className="h-12 w-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Adaptive Learning</h3>
              <p className="text-gray-600">
                Personalized learning paths that adapt to your pace and style of learning.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <Activity className="h-12 w-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Progress Tracking</h3>
              <p className="text-gray-600">
                Monitor your learning journey with detailed analytics and insights.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <Heart className="h-12 w-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Expert Support</h3>
              <p className="text-gray-600">
                Get guidance from experienced medical professionals and educators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Medical Education?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Join thousands of medical students and professionals who are already advancing their
            careers with MedTrack Hub.
          </p>
          <Link
            href="/auth/register"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center"
          >
            Get Started for Free
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </div>
      </section>

    </div>
  );
}
