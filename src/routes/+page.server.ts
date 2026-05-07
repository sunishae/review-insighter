import { fail } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { analyzeReviewText } from '$lib/server/reviewGraph';
import { reviewInputSchema } from '$lib/types/review';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return {
		form: await superValidate(zod4(reviewInputSchema))
	};
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await superValidate(request, zod4(reviewInputSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		try {
			const report = await analyzeReviewText(form.data.reviews);

			return { form, report };
		} catch (error) {
			console.error(error);

			return fail(500, {
				form,
				error: '리뷰 분석 중 오류가 발생했습니다. API 키와 입력 내용을 확인해 주세요.'
			});
		}
	}
};
