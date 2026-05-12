import React from 'react';
import { useTranslation, Trans } from 'react-i18next';
import hackslyConstruction from '../../../assets/hacksly-construction.jpg';

const LandingPage: React.FC = () => {
	const { t } = useTranslation();
	const email = "olga@larina-lab.com";

	return (
		<div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
			<div className="max-w-2xl w-full text-center space-y-8">

				{/* Хаксли */}
				<div className="flex justify-center">
					<div className="w-64 h-64 bg-white rounded-3xl shadow-xl overflow-hidden flex items-center justify-center border-4 border-white">
						<img
							src={hackslyConstruction}
							alt="Hacksly"
							className="w-full h-full object-contain"
						/>
					</div>
				</div>

				<div className="space-y-4">
					<h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#245a86]">
						<Trans i18nKey="landing.title">
							Biohacksly <span className="text-emerald-500">скоро...</span>
						</Trans>
					</h1>
					<p className="text-lg text-slate-600 leading-relaxed">
						{t('landing.description')}
					</p>
				</div>

				<div className="pt-4">
					<a
						href={`mailto:${email}`}
						className="inline-block bg-[#1678c8] hover:bg-[#024f8e] text-white font-bold py-4 px-8 rounded-full"
					>
						{t('landing.cta')}
					</a>
				</div>

				<div className="w-full bg-slate-200 rounded-full h-2.5 mt-12">
					<div className="bg-emerald-500 h-2.5 rounded-full w-[45%]"></div>
				</div>
				<p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
					Progress: MVP Development
				</p>
			</div>
		</div>
	);
};

export default LandingPage;