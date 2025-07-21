import React from 'react';
import { AnalyticsDashboard } from '../../components/AnalyticsDashboard';

export default function AnalyticsPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-8">
                <h1 className="text-3xl font-bold mb-2">
                    Study Analytics
                </h1>
                <p className="text-gray-600 mb-6">
                    Track your progress, identify patterns, and get personalized recommendations to improve your study efficiency.
                </p>
                <AnalyticsDashboard />
            </div>
        </div>
    );
}