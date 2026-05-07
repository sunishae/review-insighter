<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import type { ReviewAnalysisReport } from '$lib/types/review';
	import type { ActionData, PageData } from './$types';

	const sampleReviews = `맛은 좋은데 오늘은 배달이 너무 늦었어요. 음식이 조금 식어서 왔습니다.
양이 많고 고기가 부드러워서 만족했습니다. 다음에도 주문할게요.
국물이 포장 밖으로 조금 새서 봉투가 젖어 있었어요.
리뷰 이벤트 구성이 좋아서 기분 좋게 먹었습니다.
배달 시간이 예상보다 25분 정도 늦었습니다. 안내가 있었으면 좋겠어요.
맛은 괜찮았지만 튀김이 눅눅해져서 아쉬웠습니다.
포장이 깔끔하고 반찬도 넉넉했습니다.
국물이 또 샜어요. 용기를 바꾸면 좋을 것 같습니다.`;

	let { data, form: actionResult }: { data: PageData; form: ActionData | undefined } = $props();

	// svelte-ignore state_referenced_locally
	const { form, errors, enhance, submitting } = superForm(data.form, {
		resetForm: false
	});

	let report = $derived<ReviewAnalysisReport | null>(actionResult?.report ?? null);
	let actionError = $derived(actionResult && 'error' in actionResult ? actionResult.error : '');

	function toneClass(tone: 'positive' | 'negative' | 'issue' | 'suggestion') {
		return {
			positive: 'bg-emerald-50 text-emerald-900',
			negative: 'bg-rose-50 text-rose-900',
			issue: 'bg-orange-50 text-orange-950',
			suggestion: 'bg-stone-950 text-stone-50'
		}[tone];
	}

	function fillSampleReviews() {
		$form.reviews = sampleReviews;
	}
</script>

<svelte:head>
	<title>Review Insighter</title>
	<meta
		name="description"
		content="배달앱 리뷰를 요약하고 소상공인을 위한 운영 개선 인사이트를 제공합니다."
	/>
</svelte:head>

<main class="min-h-screen bg-stone-950 text-stone-100">
	<section class="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 lg:py-12">
		<header class="grid gap-5 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/30 md:grid-cols-[1.15fr_0.85fr] md:p-8">
			<div class="space-y-5">
				<p class="w-fit rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-sm font-medium text-amber-200">
					Upstage Solar + LangGraph.js MVP
				</p>
				<div class="space-y-3">
					<h1 class="text-4xl font-black tracking-tight text-white sm:text-5xl">
						배달 리뷰를 사장님용 실행 리포트로
					</h1>
					<p class="max-w-2xl text-lg leading-8 text-stone-300">
						매일 쌓이는 리뷰를 붙여넣으면 핵심 요약, 반복 불만, 개선 제안을 한 번에 정리합니다.
					</p>
				</div>
			</div>

			<div class="rounded-3xl bg-amber-300 p-5 text-stone-950">
				<p class="text-sm font-bold uppercase tracking-[0.2em] text-stone-700">MVP Scope</p>
				<ul class="mt-4 space-y-3 text-sm font-semibold">
					<li>리뷰 텍스트 입력</li>
					<li>AI 요약 및 감성 분류</li>
					<li>반복 문제와 개선 액션 도출</li>
				</ul>
			</div>
		</header>

		<form method="POST" use:enhance class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
			<section class="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 sm:p-6">
				<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 class="text-2xl font-bold text-white">리뷰 입력</h2>
						<p class="mt-1 text-sm text-stone-400">배달앱 리뷰를 줄 단위로 붙여넣으세요.</p>
					</div>
					<button
						type="button"
						class="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-stone-200 transition hover:border-amber-200 hover:text-amber-100"
						onclick={fillSampleReviews}
					>
						샘플 리뷰 넣기
					</button>
				</div>

				<textarea
					name="reviews"
					bind:value={$form.reviews}
					class="h-80 w-full resize-none rounded-3xl border border-white/10 bg-stone-900/80 p-5 leading-7 text-stone-100 outline-none transition placeholder:text-stone-600 focus:border-amber-300/60 focus:ring-4 focus:ring-amber-300/10"
					placeholder="예: 맛은 좋았는데 배달이 늦었어요. 국물이 조금 샜습니다..."
				></textarea>

				{#if $errors.reviews}
					<p class="mt-3 rounded-2xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-100">
						{$errors.reviews[0]}
					</p>
				{/if}

				<div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<p class="text-sm text-stone-500">{$form.reviews.length.toLocaleString()}자 입력됨</p>
					<button
						type="submit"
						class="rounded-full bg-amber-300 px-6 py-3 font-black text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
						disabled={$submitting}
					>
						{$submitting ? '분석 중...' : '분석하기'}
					</button>
				</div>

				{#if actionError}
					<p class="mt-4 rounded-2xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-100">
						{actionError}
					</p>
				{/if}
			</section>

			<section class="rounded-[2rem] border border-white/10 bg-stone-100 p-5 text-stone-950 sm:p-6">
				<div class="mb-5">
					<p class="text-sm font-bold uppercase tracking-[0.2em] text-amber-700">Analysis Report</p>
					<h2 class="mt-2 text-3xl font-black">오늘의 리뷰 인사이트</h2>
				</div>

				{#if report}
					<div class="space-y-4">
						<article class="rounded-3xl bg-white p-5 shadow-sm">
							<h3 class="font-black">핵심 요약</h3>
							<p class="mt-2 leading-7 text-stone-700">{report.summary}</p>
						</article>

						<div class="grid gap-4 sm:grid-cols-2">
							{@render ReportList('좋았던 점', report.positives, 'positive')}
							{@render ReportList('아쉬웠던 점', report.negatives, 'negative')}
						</div>

						{@render ReportList('반복되는 문제', report.recurringIssues, 'issue')}
						{@render ReportList('개선 제안', report.suggestions, 'suggestion')}
					</div>
				{:else}
					<div class="flex min-h-80 items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white/70 p-8 text-center">
						<p class="max-w-sm text-stone-500">
							리뷰를 입력하고 분석하기를 누르면 사장님이 바로 읽을 수 있는 리포트가 표시됩니다.
						</p>
					</div>
				{/if}
			</section>
		</form>
	</section>
</main>

{#snippet ReportList(title: string, items: string[], tone: 'positive' | 'negative' | 'issue' | 'suggestion')}
	<article class="rounded-3xl bg-white p-5 shadow-sm">
		<h3 class="font-black">{title}</h3>
		{#if items.length > 0}
			<ul class="mt-3 space-y-2">
				{#each items as item}
					<li class="rounded-2xl px-4 py-3 text-sm leading-6 {toneClass(tone)}">{item}</li>
				{/each}
			</ul>
		{:else}
			<p class="mt-3 text-sm text-stone-500">분석된 항목이 없습니다.</p>
		{/if}
	</article>
{/snippet}
