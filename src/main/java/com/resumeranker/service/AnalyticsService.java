package com.resumeranker.service;

import com.resumeranker.entity.AnalyticsResult;
import com.resumeranker.entity.MatchResult;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AnalyticsService {

    private final RankingService rankingService;

    public AnalyticsService(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    public AnalyticsResult getJobAnalytics(Long jobId) {

        List<MatchResult> results =
                rankingService.rankCandidates(jobId);

        AnalyticsResult analytics = new AnalyticsResult();

        analytics.setJobId(jobId);
        analytics.setTotalCandidates(results.size());

        if (results.isEmpty()) {
            analytics.setAverageScore(0);
            analytics.setHighestScore(0);
            analytics.setLowestScore(0);
            return analytics;
        }

        double totalScore = 0;

        for (MatchResult result : results) {
            totalScore += result.getOverallScore();
        }

        analytics.setAverageScore(
                totalScore / results.size()
        );

        analytics.setHighestScore(
                results.get(0).getOverallScore()
        );

        analytics.setLowestScore(
                results.get(results.size() - 1).getOverallScore()
        );

        return analytics;
    }
}