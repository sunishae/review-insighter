import { END, START, Annotation, StateGraph } from '@langchain/langgraph';
import { reviewerPersonas, reviewerResultSchema, type ReviewerOutput } from '$lib/types/reviewer';
import { createUpstageModel } from './upstage';

const ReviewerState = Annotation.Root({
	recipeText: Annotation<string>,
	reviews: Annotation<ReviewerOutput[] | undefined>
});

function extractJson(text: string) {
	const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
	const candidate = fenced ?? text;
	const start = candidate.indexOf('{');
	const end = candidate.lastIndexOf('}');

	if (start === -1 || end === -1 || end <= start) {
		throw new Error('AI response did not include JSON.');
	}

	return candidate.slice(start, end + 1);
}

async function generateReviews(state: typeof ReviewerState.State) {
	const model = createUpstageModel();

	const personasDescription = reviewerPersonas
		.map((p) => `- ${p.name} (선호 음식: ${p.preferredCuisine}): ${p.personality}`)
		.join('\n');

	const response = await model.invoke([
		{
			role: 'system',
			content:
				'당신은 다양한 취향을 가진 음식 리뷰어들을 시뮬레이션하는 전문가입니다. 각 리뷰어의 성격과 취향을 반드시 반영하여 실제 사람이 쓴 것처럼 자연스러운 배달앱 리뷰를 작성합니다. 반드시 한국어로 답변하세요. 반드시 JSON만 출력하세요.'
		},
		{
			role: 'user',
			content: `아래 리뷰어들이 주어진 요리 레시피로 만들어진 음식을 실제로 배달 주문해서 먹었다고 가정하고, 각자의 취향과 성격에 맞는 배달앱 리뷰를 작성해주세요.

리뷰어 목록:
${personasDescription}

출력 형식:
{
  "reviews": [
    {
      "reviewerName": "리뷰어 이름",
      "preferredCuisine": "선호 음식",
      "rating": 1~5 정수,
      "review": "리뷰 내용"
    }
  ]
}

규칙:
- 각 리뷰어의 취향과 성격을 반드시 반영하세요.
- 리뷰는 실제 배달앱 리뷰처럼 자연스럽고 구체적으로 작성하세요 (50~150자).
- 평점(rating)은 1~5 정수로 리뷰어의 취향 적합도와 레시피 품질을 기반으로 결정하세요.
- 자신의 선호 음식 계열이 아니어도 맛이 좋으면 높은 평점을 줄 수 있습니다.
- 리뷰어마다 반드시 서로 다른 관점과 어조로 작성하세요.
- 모든 리뷰어(${reviewerPersonas.length}명)에 대해 빠짐없이 작성하세요.

요리 레시피:
${state.recipeText}`
		}
	]);

	const content = Array.isArray(response.content)
		? response.content.map((item) => ('text' in item ? item.text : '')).join('\n')
		: response.content;

	const parsed = JSON.parse(extractJson(content));
	const result = reviewerResultSchema.parse(parsed);

	return { reviews: result.reviews };
}

function normalizeReviews(state: typeof ReviewerState.State) {
	return {
		reviews: reviewerResultSchema.parse({ reviews: state.reviews ?? [] }).reviews
	};
}

export const reviewerGraph = new StateGraph(ReviewerState)
	.addNode('generateReviews', generateReviews)
	.addNode('normalizeReviews', normalizeReviews)
	.addEdge(START, 'generateReviews')
	.addEdge('generateReviews', 'normalizeReviews')
	.addEdge('normalizeReviews', END)
	.compile();

export async function generateRecipeReviews(recipeText: string) {
	const result = await reviewerGraph.invoke({ recipeText });
	return reviewerResultSchema.parse({ reviews: result.reviews }).reviews;
}
