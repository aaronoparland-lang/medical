'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Clock, 
  BookOpen, 
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Brain,
  Lightbulb
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface PerformanceData {
  userId: string;
  overallScore: number;
  categoryBreakdown: {
    category: string;
    score: number;
    questionsAnswered: number;
    averageTime: number;
    strengths: string[];
    weaknesses: string[];
  }[];
  learningTrends: {
    date: string;
    score: number;
    category: string;
  }[];
  knowledgeGaps: {
    topic: string;
    severity: 'low' | 'medium' | 'high';
    recommendedActions: string[];
  }[];
  studyRecommendations: {
    priority: 'high' | 'medium' | 'low';
    topic: string;
    estimatedStudyTime: number;
    resources: string[];
  }[];
  nextSteps: string[];
}

interface PerformanceAnalyticsProps {
  userId: string;
  assessmentId?: string;
  timeframe?: { start: Date; end: Date };
}

export function PerformanceAnalytics({ userId, assessmentId, timeframe }: PerformanceAnalyticsProps) {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, [userId, assessmentId, timeframe]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (assessmentId) params.append('assessmentId', assessmentId);
      if (timeframe) {
        params.append('startDate', timeframe.start.toISOString());
        params.append('endDate', timeframe.end.toISOString());
      }

      const response = await fetch(`/api/assessments/analytics?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const analyticsData = await response.json();
        setData(analyticsData);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'low': return <BookOpen className="h-4 w-4 text-blue-500" />;
      default: return <BookOpen className="h-4 w-4 text-gray-500" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="animate-pulse h-4 bg-gray-200 rounded w-1/4"></div>
            </CardHeader>
            <CardContent>
              <div className="animate-pulse space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium mb-2">No Analytics Data</h3>
          <p className="text-gray-600">Complete some assessments to see your performance analytics.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-500" />
            Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-3xl font-bold ${getScoreColor(data.overallScore)}`}>
                {data.overallScore.toFixed(1)}%
              </div>
              <p className="text-gray-600">Average Score</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-gray-900">
                {data.categoryBreakdown.reduce((sum, cat) => sum + cat.questionsAnswered, 0)}
              </div>
              <p className="text-gray-600">Questions Answered</p>
            </div>
          </div>
          <Progress value={data.overallScore} className="h-3" />
        </CardContent>
      </Card>

      {/* Learning Trends */}
      {data.learningTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Learning Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.learningTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(date) => new Date(date).toLocaleDateString()}
                  />
                  <YAxis domain={[0, 100]} />
                  <Tooltip 
                    labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    formatter={(value) => [`${value}%`, 'Score']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-500" />
            Performance by Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.categoryBreakdown.map((category, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{category.category}</h4>
                    <Badge variant="outline">
                      {category.questionsAnswered} questions
                    </Badge>
                  </div>
                  <div className={`font-semibold ${getScoreColor(category.score)}`}>
                    {category.score.toFixed(1)}%
                  </div>
                </div>
                <Progress value={category.score} className="h-2" />
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Avg. time: {Math.round(category.averageTime)}s</span>
                  {category.score >= 80 ? (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="h-3 w-3" />
                      Strong area
                    </span>
                  ) : category.score < 60 ? (
                    <span className="flex items-center gap-1 text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      Needs improvement
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Knowledge Gaps */}
      {data.knowledgeGaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-orange-500" />
              Knowledge Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.knowledgeGaps.map((gap, index) => (
                <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(gap.severity)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{gap.topic}</h4>
                    <Badge className={getSeverityColor(gap.severity)}>
                      {gap.severity} priority
                    </Badge>
                  </div>
                  <ul className="text-sm space-y-1">
                    {gap.recommendedActions.map((action, actionIndex) => (
                      <li key={actionIndex} className="flex items-start gap-2">
                        <span className="text-gray-400">•</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Study Recommendations */}
      {data.studyRecommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Study Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.studyRecommendations.map((rec, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getPriorityIcon(rec.priority)}
                      <h4 className="font-medium">{rec.topic}</h4>
                    </div>
                    <div className="text-sm text-gray-600">
                      ~{rec.estimatedStudyTime} min
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Recommended resources:</p>
                    <ul className="text-sm space-y-1">
                      {rec.resources.map((resource, resourceIndex) => (
                        <li key={resourceIndex} className="flex items-center gap-2">
                          <BookOpen className="h-3 w-3 text-gray-400" />
                          <span>{resource}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      {data.nextSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-500" />
              Next Steps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {data.nextSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="text-gray-700">{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
