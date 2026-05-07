import { z } from 'zod';

export const reviewInputSchema = z.object({
	reviews: z
		.string()
		.trim()
		.min(1, '분석할 리뷰를 입력해 주세요.')
		.max(20_000, '리뷰가 너무 깁니다. 20,000자 이하로 입력해 주세요.')
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;

export const reviewAnalysisReportSchema = z.object({
	summary: z.string().default(''),
	positives: z.array(z.string()).default([]),
	negatives: z.array(z.string()).default([]),
	recurringIssues: z.array(z.string()).default([]),
	suggestions: z.array(z.string()).default([])
});

export type ReviewAnalysisReport = z.infer<typeof reviewAnalysisReportSchema>;

export type AnalyzeReviewsResponse = {
	report: ReviewAnalysisReport;
};

export type AnalyzeReviewsError = {
	error: string;
};
