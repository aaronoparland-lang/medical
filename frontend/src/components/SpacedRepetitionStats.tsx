import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, CircularProgress } from '@mui/material';
import { flashcardApi, CardStats } from '../services/flashcardApi';
import { useAuth } from '../hooks/useAuth';

export const SpacedRepetitionStats: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<CardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) return;
            try {
                const data = await flashcardApi.getCardStats(user.id);
                setStats(data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    if (!stats) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <Typography color="textSecondary">No statistics available</Typography>
            </Box>
        );
    }

    return (
        <Card>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Spaced Repetition Progress
                </Typography>
                <Grid container spacing={3}>
                    <Grid item xs={6} sm={3}>
                        <Box textAlign="center">
                            <Typography variant="h4" color="primary">
                                {stats.total}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Total Cards
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Box textAlign="center">
                            <Typography variant="h4" color="error">
                                {stats.due}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Due Today
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Box textAlign="center">
                            <Typography variant="h4" color="warning.main">
                                {stats.upcoming}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Upcoming
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                        <Box textAlign="center">
                            <Typography variant="h4" color="success.main">
                                {stats.averageInterval.toFixed(1)}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Avg. Interval (days)
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}; 