'use client'
import { pm } from '@/lib/phrases'
import { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '../context/LanguageContext'

type RouteKey = 'workstudy' | 'workholidays' | 'nomada' | 'aupair' | 'petsitting' | 'voluntariado'

const ROUTE_STYLE: Record<RouteKey, { emoji: string; href: string; color: string }> = {
  workstudy: { emoji: '🎓', href: '/work-and-study', color: '#e8572a' },
  workholidays: { emoji: '🌴', href: '/work-and-holidays', color: '#22c55e' },
  nomada: { emoji: '💻', href: '/nomada-digital', color: '#3b82f6' },
  aupair: { emoji: '👶', href: '/au-pair', color: '#ec4899' },
  petsitting: { emoji: '🐾', href: '/pet-sitting', color: '#f59e0b' },
  voluntariado: { emoji: '🌱', href: '/voluntariado', color: '#22c55e' },
}

const ALTERNATIVES: Record<RouteKey, RouteKey[]> = {
  workstudy: ['workholidays', 'aupair'],
  workholidays: ['workstudy', 'voluntariado'],
  nomada: ['petsitting', 'workstudy'],
  aupair: ['workholidays', 'voluntariado'],
  petsitting: ['voluntariado', 'nomada'],
  voluntariado: ['petsitting', 'aupair'],
}

const translations = {
  es: {
    nav_brand: '✈️ Lifestyle & Travel',
    progress_label: (current: number, total: number) => `Pregunta ${current} de ${total}`,
    result_title: 'Tu ruta ideal es...',
    result_sub: 'Basado en tus respuestas',
    result_label: 'Recomendación principal',
    result_cta: 'Ver Blueprint Completo →',
    alternatives_label: 'También podrían interesarte:',
    know_title: '⚠️ Lo que debes saber',
    steps_title: '🧭 Tus primeros pasos',
    disclaimer: 'Esta es una orientación general, no asesoría legal. Verifica siempre los requisitos oficiales del país.',
    restart: '🔄 Repetir el quiz',
    questions: [
      {
        id: 1, emoji: '🎯',
        question: '¿Qué quieres hacer principalmente en el extranjero?',
        options: [
          { label: 'Estudiar (inglés u otro programa) y vivir en otro país', value: 'study' },
          { label: 'Trabajar y ganar dinero', value: 'work' },
          { label: 'Vivir con una familia y cuidar niños', value: 'kids' },
          { label: 'Viajar por el mundo cuidando casas y mascotas', value: 'travel' },
          { label: 'Viajar con poco dinero: trabajar a cambio de alojamiento y comida', value: 'exchange' },
        ],
      },
      {
        id: 2, emoji: '💼',
        question: '¿Tienes trabajo remoto o ingresos desde internet?',
        options: [
          { label: 'Sí, trabajo remoto o negocio con ingresos estables', value: 'yes' },
          { label: 'Soy freelancer o emprendedor, con ingresos variables', value: 'partial' },
          { label: 'No, no tengo ingresos remotos', value: 'no' },
        ],
      },
      {
        id: 3, emoji: '💰',
        question: '¿Con cuánto dinero cuentas para empezar, sin contar el vuelo?',
        options: [
          { label: 'Menos de $2,000 USD', value: 'low' },
          { label: '$2,000 – $5,000 USD', value: 'medium' },
          { label: '$5,000 – $15,000 USD', value: 'high' },
          { label: 'Más de $15,000 USD', value: 'vhigh' },
        ],
      },
      {
        id: 4, emoji: '🎂',
        question: '¿Qué edad tienes?',
        options: [
          { label: '18 – 25 años', value: 'young' },
          { label: '26 – 30 años', value: 'mid' },
          { label: '31 – 35 años', value: 'senior' },
          { label: '36 años o más', value: 'mature' },
        ],
      },
      {
        id: 5, emoji: '📅',
        question: '¿Cuánto tiempo quieres quedarte fuera?',
        options: [
          { label: '1 – 3 meses', value: 'short' },
          { label: '3 – 6 meses', value: 'mid' },
          { label: '6 – 12 meses', value: 'long' },
          { label: 'Más de 1 año', value: 'vlong' },
        ],
      },
      {
        id: 6, emoji: '🗣️',
        question: '¿Qué nivel de inglés tienes?',
        options: [
          { label: 'Básico: entiendo poco', value: 'basic' },
          { label: 'Intermedio: me defiendo en conversaciones', value: 'mid' },
          { label: 'Avanzado: puedo trabajar en inglés', value: 'adv' },
        ],
      },
    ],
    routes: {
      workstudy: {
        visa: 'Visa Work and Study', short: 'Work and Study',
        reason: 'Quieres estudiar. Con una visa de estudiante vives en otro país mientras aprendes inglés u otro programa y, según el país y el tipo de curso, puedes trabajar algunas horas a la semana.',
        warning: 'El permiso de trabajo depende del país y del tipo de curso. Por ejemplo, en Canadá una escuela de inglés NO te permite trabajar. Confirma las condiciones en el blueprint del país antes de pagar.',
        steps: [
          'Elige 2 o 3 países y compara el costo de escuelas y de vida en el blueprint.',
          'Confirma que tu programa permite trabajar y cuántas horas.',
          'Reúne pasaporte vigente, prueba de fondos y seguro médico antes de reservar.',
        ],
      },
      workholidays: {
        visa: 'Visa Work and Holidays', short: 'Work and Holidays',
        reason: 'Quieres trabajar y tu perfil encaja. Con la Working Holiday puedes vivir y trabajar legalmente en el país de destino sin tener un empleo previo, y cambiar de trabajo con libertad.',
        warning: 'Cada país tiene límites de edad y cupos según tu nacionalidad, y algunos funcionan por sorteo. Revisa la lista de tu pasaporte antes de planear nada.',
        steps: [
          'Mira en el blueprint qué países te aceptan según tu pasaporte y tu edad.',
          'Revisa las fechas de apertura de cupos y el dinero mínimo que piden.',
          'Prepara tu CV en inglés y ahorros para el primer mes.',
        ],
      },
      nomada: {
        visa: 'Visa Nómada Digital', short: 'Nómada Digital',
        reason: 'Tienes trabajo remoto o ingresos online. La Visa Nómada Digital te permite vivir legalmente en otro país mientras sigues trabajando para tus clientes o tu empresa.',
        warning: 'Todo depende de demostrar ingresos estables que vengan de fuera del país destino. No elijas el país primero: elígelo según tu ingreso mensual. Georgia (desde $2,000) y Hungría (desde €3,000) son los puntos de entrada más accesibles.',
        steps: [
          'Calcula tu ingreso mensual comprobable (contratos, facturas, extractos).',
          'Compara el mínimo de cada país en el blueprint y elige según tu ingreso.',
          'Revisa los impuestos sobre ingresos extranjeros del destino antes de aplicar.',
        ],
      },
      aupair: {
        visa: 'Visa Au Pair', short: 'Au Pair',
        reason: 'Quieres cuidar niños. Con la Visa Au Pair vives con una familia anfitriona, con alojamiento y comida incluidos y una compensación semanal, y practicas el idioma todos los días.',
        warning: 'No puedes aplicar sin una familia confirmada y un contrato firmado. Cada país tiene su límite de edad (18–26 o 18–30 según el destino). Ojo: Irlanda NO tiene visa au pair para personas de fuera de la UE.',
        steps: [
          'Elige el país según tu edad y tu idioma en la tabla del blueprint.',
          'Arma tu perfil con tu experiencia cuidando niños y tus referencias.',
          'Contacta familias en un portal verificado y firma el contrato antes de tramitar la visa.',
        ],
      },
      petsitting: {
        visa: 'Pet & House Sitting', short: 'Pet Sitting',
        reason: 'Quieres viajar y tienes ingresos propios. El pet sitting te da alojamiento gratis a cambio de cuidar mascotas y casas; combinado con trabajo remoto, tu gasto en vivienda baja casi a cero.',
        warning: 'No es un trabajo pagado: funciona con visa de turista como intercambio y no puedes recibir salario con ese estatus. Necesitas tu propio ingreso y un colchón de €1,500–3,000 para los primeros sits.',
        steps: [
          'Crea tu perfil en una plataforma (TrustedHousesitters es la más grande), con fotos y verificación.',
          'Empieza con estancias cortas para juntar reseñas.',
          'Respeta siempre los días máximos de estancia como turista de cada país.',
        ],
      },
      voluntariado: {
        visa: 'Voluntariado Internacional', short: 'Voluntariado',
        reason: 'Quieres viajar con poco dinero. En el voluntariado trabajas unas horas al día y a cambio recibes alojamiento y comida, así tu gasto mensual puede acercarse a cero.',
        warning: 'Entras como turista y normalmente no genera ingresos. Lleva dinero de respaldo para el vuelo y las emergencias, y revisa los requisitos de entrada del país (por ejemplo, ETIAS en Europa).',
        steps: [
          'Compara plataformas (Worldpackers, Workaway, WWOOF) según el tipo de proyecto.',
          'Crea un perfil con foto y presentación, y escribe a varios anfitriones.',
          'Revisa las reseñas del anfitrión y acuerda por escrito las horas y lo que incluye.',
        ],
      },
    },
    tips: {
      english_basic: 'Con inglés básico te costará más encontrar trabajo. Considera empezar con unas semanas de estudio para ganar nivel.',
      capital_low_study: 'Los programas de estudio parten desde unos €3,000. Con menos de $2,000 USD, ahorra un poco más o empieza con Voluntariado o Au Pair.',
      time_short: 'Para estancias de 1 a 3 meses esta ruta rinde menos; Voluntariado y Pet Sitting son más flexibles.',
      age_aupair: 'Con 36 años o más probablemente superes el límite de edad de la mayoría de países para Au Pair.',
      income_partial: 'Con ingresos variables, junta comprobantes de varios meses (extractos, facturas): es lo que suelen revisar.',
      capital_low_pets: 'Con poco ahorro, asegúrate de que tu ingreso remoto cubra comida y transporte cada mes.',
      age_mature_work: 'La Working Holiday suele tener límite de edad (hasta 30 o 35 según el país). Con tu edad, Work and Study o Nómada Digital son rutas más abiertas.',
    },
  },
  pt: {
    nav_brand: '✈️ Lifestyle & Travel',
    progress_label: (current: number, total: number) => `Pergunta ${current} de ${total}`,
    result_title: 'Sua rota ideal é...',
    result_sub: 'Com base nas suas respostas',
    result_label: 'Recomendação principal',
    result_cta: 'Ver Blueprint Completo →',
    alternatives_label: 'Também podem te interessar:',
    know_title: '⚠️ O que você precisa saber',
    steps_title: '🧭 Seus primeiros passos',
    disclaimer: 'Esta é uma orientação geral, não assessoria jurídica. Sempre confirme os requisitos oficiais do país.',
    restart: '🔄 Refazer o quiz',
    questions: [
      {
        id: 1, emoji: '🎯',
        question: 'O que você quer fazer principalmente no exterior?',
        options: [
          { label: 'Estudar (inglês ou outro programa) e morar em outro país', value: 'study' },
          { label: 'Trabalhar e ganhar dinheiro', value: 'work' },
          { label: 'Morar com uma família e cuidar de crianças', value: 'kids' },
          { label: 'Viajar pelo mundo cuidando de casas e animais', value: 'travel' },
          { label: 'Viajar com pouco dinheiro: trabalhar em troca de hospedagem e comida', value: 'exchange' },
        ],
      },
      {
        id: 2, emoji: '💼',
        question: 'Você tem trabalho remoto ou renda pela internet?',
        options: [
          { label: 'Sim, trabalho remoto ou negócio com renda estável', value: 'yes' },
          { label: 'Sou freelancer ou empreendedor, com renda variável', value: 'partial' },
          { label: 'Não, não tenho renda remota', value: 'no' },
        ],
      },
      {
        id: 3, emoji: '💰',
        question: 'Com quanto dinheiro você conta para começar, sem contar a passagem?',
        options: [
          { label: 'Menos de $2.000 USD', value: 'low' },
          { label: '$2.000 – $5.000 USD', value: 'medium' },
          { label: '$5.000 – $15.000 USD', value: 'high' },
          { label: 'Mais de $15.000 USD', value: 'vhigh' },
        ],
      },
      {
        id: 4, emoji: '🎂',
        question: 'Quantos anos você tem?',
        options: [
          { label: '18 – 25 anos', value: 'young' },
          { label: '26 – 30 anos', value: 'mid' },
          { label: '31 – 35 anos', value: 'senior' },
          { label: '36 anos ou mais', value: 'mature' },
        ],
      },
      {
        id: 5, emoji: '📅',
        question: 'Por quanto tempo você quer ficar fora?',
        options: [
          { label: '1 – 3 meses', value: 'short' },
          { label: '3 – 6 meses', value: 'mid' },
          { label: '6 – 12 meses', value: 'long' },
          { label: 'Mais de 1 ano', value: 'vlong' },
        ],
      },
      {
        id: 6, emoji: '🗣️',
        question: 'Qual é o seu nível de inglês?',
        options: [
          { label: 'Básico: entendo pouco', value: 'basic' },
          { label: 'Intermediário: me viro em conversas', value: 'mid' },
          { label: 'Avançado: consigo trabalhar em inglês', value: 'adv' },
        ],
      },
    ],
    routes: {
      workstudy: {
        visa: 'Visto Work and Study', short: 'Work and Study',
        reason: 'Você quer estudar. Com um visto de estudante você mora em outro país enquanto aprende inglês ou outro programa e, dependendo do país e do tipo de curso, pode trabalhar algumas horas por semana.',
        warning: 'A permissão de trabalho depende do país e do tipo de curso. Por exemplo, no Canadá uma escola de inglês NÃO permite trabalhar. Confirme as condições no blueprint do país antes de pagar.',
        steps: [
          'Escolha 2 ou 3 países e compare o custo das escolas e da vida no blueprint.',
          'Confirme se o seu programa permite trabalhar e quantas horas.',
          'Reúna passaporte válido, comprovante de fundos e seguro saúde antes de reservar.',
        ],
      },
      workholidays: {
        visa: 'Visto Work and Holidays', short: 'Work and Holidays',
        reason: 'Você quer trabalhar e o seu perfil se encaixa. Com o Working Holiday você pode morar e trabalhar legalmente no país de destino sem ter um emprego prévio, e trocar de trabalho com liberdade.',
        warning: 'Cada país tem limites de idade e vagas conforme a sua nacionalidade, e alguns funcionam por sorteio. Veja a lista do seu passaporte antes de planejar qualquer coisa.',
        steps: [
          'Veja no blueprint quais países aceitam você conforme o seu passaporte e a sua idade.',
          'Confira as datas de abertura de vagas e o dinheiro mínimo exigido.',
          'Prepare seu currículo em inglês e economias para o primeiro mês.',
        ],
      },
      nomada: {
        visa: 'Visto Nômade Digital', short: 'Nômade Digital',
        reason: 'Você tem trabalho remoto ou renda online. O Visto Nômade Digital permite que você more legalmente em outro país enquanto continua trabalhando para seus clientes ou sua empresa.',
        warning: 'Tudo depende de comprovar renda estável vinda de fora do país de destino. Não escolha o país primeiro: escolha de acordo com a sua renda mensal. Geórgia (a partir de $2.000) e Hungria (a partir de €3,000) são as portas de entrada mais acessíveis.',
        steps: [
          'Calcule sua renda mensal comprovável (contratos, notas, extratos).',
          'Compare o mínimo de cada país no blueprint e escolha conforme a sua renda.',
          'Confira os impostos sobre renda estrangeira do destino antes de se candidatar.',
        ],
      },
      aupair: {
        visa: 'Visto Au Pair', short: 'Au Pair',
        reason: 'Você quer cuidar de crianças. Com o Visto Au Pair você mora com uma família anfitriã, com hospedagem e comida incluídas e uma compensação semanal, e pratica o idioma todos os dias.',
        warning: 'Você não pode se candidatar sem uma família confirmada e um contrato assinado. Cada país tem seu limite de idade (18–26 ou 18–30 conforme o destino). Atenção: a Irlanda NÃO tem visto au pair para quem é de fora da UE.',
        steps: [
          'Escolha o país conforme a sua idade e o seu idioma na tabela do blueprint.',
          'Monte seu perfil com sua experiência cuidando de crianças e suas referências.',
          'Entre em contato com famílias em um portal verificado e assine o contrato antes de pedir o visto.',
        ],
      },
      petsitting: {
        visa: 'Pet & House Sitting', short: 'Pet Sitting',
        reason: 'Você quer viajar e tem renda própria. O pet sitting dá hospedagem grátis em troca de cuidar de animais e casas; combinado com trabalho remoto, seu gasto com moradia cai para quase zero.',
        warning: 'Não é um trabalho remunerado: funciona com visto de turista como troca e você não pode receber salário com esse status. Você precisa da sua própria renda e de uma reserva de €1,500–3,000 para os primeiros sits.',
        steps: [
          'Crie seu perfil em uma plataforma (TrustedHousesitters é a maior), com fotos e verificação.',
          'Comece com estadias curtas para juntar avaliações.',
          'Respeite sempre os dias máximos de permanência como turista de cada país.',
        ],
      },
      voluntariado: {
        visa: 'Voluntariado Internacional', short: 'Voluntariado',
        reason: 'Você quer viajar com pouco dinheiro. No voluntariado você trabalha algumas horas por dia e em troca recebe hospedagem e comida, então seu gasto mensal pode chegar perto de zero.',
        warning: 'Você entra como turista e normalmente não gera renda. Leve dinheiro de reserva para a passagem e emergências, e confira os requisitos de entrada do país (por exemplo, ETIAS na Europa).',
        steps: [
          'Compare plataformas (Worldpackers, Workaway, WWOOF) conforme o tipo de projeto.',
          'Crie um perfil com foto e apresentação, e escreva para vários anfitriões.',
          'Veja as avaliações do anfitrião e combine por escrito as horas e o que está incluído.',
        ],
      },
    },
    tips: {
      english_basic: 'Com inglês básico será mais difícil encontrar trabalho. Considere começar com algumas semanas de estudo para ganhar nível.',
      capital_low_study: 'Os programas de estudo começam em torno de €3,000. Com menos de $2.000 USD, economize um pouco mais ou comece com Voluntariado ou Au Pair.',
      time_short: 'Para estadias de 1 a 3 meses essa rota rende menos; Voluntariado e Pet Sitting são mais flexíveis.',
      age_aupair: 'Com 36 anos ou mais, você provavelmente passa do limite de idade da maioria dos países para Au Pair.',
      income_partial: 'Com renda variável, junte comprovantes de vários meses (extratos, notas): é o que costumam conferir.',
      capital_low_pets: 'Com pouca reserva, garanta que a sua renda remota cubra comida e transporte todo mês.',
      age_mature_work: 'O Working Holiday costuma ter limite de idade (até 30 ou 35 conforme o país). Na sua idade, Work and Study ou Nômade Digital são rotas mais abertas.',
    },
  },
  en: {
    nav_brand: '✈️ Lifestyle & Travel',
    progress_label: (current: number, total: number) => `Question ${current} of ${total}`,
    result_title: 'Your ideal route is...',
    result_sub: 'Based on your answers',
    result_label: 'Main recommendation',
    result_cta: 'View Full Blueprint →',
    alternatives_label: 'You might also like:',
    know_title: '⚠️ What you should know',
    steps_title: '🧭 Your first steps',
    disclaimer: 'This is general guidance, not legal advice. Always check the official requirements of the country.',
    restart: '🔄 Retake the quiz',
    questions: [
      {
        id: 1, emoji: '🎯',
        question: 'What do you mainly want to do abroad?',
        options: [
          { label: 'Study (English or another program) and live in another country', value: 'study' },
          { label: 'Work and earn money', value: 'work' },
          { label: 'Live with a family and look after children', value: 'kids' },
          { label: 'Travel the world looking after homes and pets', value: 'travel' },
          { label: 'Travel on a tight budget: work in exchange for accommodation and food', value: 'exchange' },
        ],
      },
      {
        id: 2, emoji: '💼',
        question: 'Do you have remote work or income from the internet?',
        options: [
          { label: 'Yes, remote work or a business with stable income', value: 'yes' },
          { label: 'I am a freelancer or entrepreneur with variable income', value: 'partial' },
          { label: 'No, I have no remote income', value: 'no' },
        ],
      },
      {
        id: 3, emoji: '💰',
        question: 'How much money do you have to start, not counting the flight?',
        options: [
          { label: 'Less than $2,000 USD', value: 'low' },
          { label: '$2,000 – $5,000 USD', value: 'medium' },
          { label: '$5,000 – $15,000 USD', value: 'high' },
          { label: 'More than $15,000 USD', value: 'vhigh' },
        ],
      },
      {
        id: 4, emoji: '🎂',
        question: 'How old are you?',
        options: [
          { label: '18 – 25 years', value: 'young' },
          { label: '26 – 30 years', value: 'mid' },
          { label: '31 – 35 years', value: 'senior' },
          { label: '36 years or older', value: 'mature' },
        ],
      },
      {
        id: 5, emoji: '📅',
        question: 'How long do you want to stay abroad?',
        options: [
          { label: '1 – 3 months', value: 'short' },
          { label: '3 – 6 months', value: 'mid' },
          { label: '6 – 12 months', value: 'long' },
          { label: 'More than 1 year', value: 'vlong' },
        ],
      },
      {
        id: 6, emoji: '🗣️',
        question: 'What is your English level?',
        options: [
          { label: 'Basic: I understand very little', value: 'basic' },
          { label: 'Intermediate: I can hold a conversation', value: 'mid' },
          { label: 'Advanced: I can work in English', value: 'adv' },
        ],
      },
    ],
    routes: {
      workstudy: {
        visa: 'Work and Study Visa', short: 'Work and Study',
        reason: 'You want to study. With a student visa you live in another country while you learn English or take another program and, depending on the country and type of course, you may be able to work a few hours a week.',
        warning: 'Work permission depends on the country and the type of course. For example, in Canada an English school does NOT allow you to work. Check the conditions in the country blueprint before you pay.',
        steps: [
          'Pick 2 or 3 countries and compare school and living costs in the blueprint.',
          'Confirm that your program allows work and how many hours.',
          'Gather a valid passport, proof of funds and health insurance before you book.',
        ],
      },
      workholidays: {
        visa: 'Work and Holidays Visa', short: 'Work and Holidays',
        reason: 'You want to work and your profile fits. With a Working Holiday you can live and work legally in the destination country without a job lined up, and change jobs freely.',
        warning: 'Each country has age limits and quotas depending on your nationality, and some work by lottery. Check the list for your passport before planning anything.',
        steps: [
          'See in the blueprint which countries accept you based on your passport and age.',
          'Check when quotas open and the minimum funds they ask for.',
          'Prepare your CV in English and savings for your first month.',
        ],
      },
      nomada: {
        visa: 'Digital Nomad Visa', short: 'Digital Nomad',
        reason: 'You have remote work or online income. The Digital Nomad Visa lets you live legally in another country while you keep working for your clients or company.',
        warning: 'Everything depends on proving stable income that comes from outside the destination country. Do not pick the country first: pick it based on your monthly income. Georgia (from $2,000) and Hungary (from €3,000) are the most accessible entry points.',
        steps: [
          'Work out your provable monthly income (contracts, invoices, statements).',
          'Compare each country minimum in the blueprint and choose based on your income.',
          'Check the destination tax rules on foreign income before you apply.',
        ],
      },
      aupair: {
        visa: 'Au Pair Visa', short: 'Au Pair',
        reason: 'You want to look after children. With the Au Pair Visa you live with a host family, with accommodation and food included and a weekly allowance, and you practise the language every day.',
        warning: 'You cannot apply without a confirmed family and a signed contract. Each country has its own age limit (18–26 or 18–30 depending on the destination). Note: Ireland has NO au pair visa for people from outside the EU.',
        steps: [
          'Choose the country based on your age and language in the blueprint table.',
          'Build your profile with your childcare experience and references.',
          'Contact families on a verified portal and sign the contract before applying for the visa.',
        ],
      },
      petsitting: {
        visa: 'Pet & House Sitting', short: 'Pet Sitting',
        reason: 'You want to travel and you have your own income. Pet sitting gives you free accommodation in exchange for looking after pets and homes; combined with remote work, your housing cost drops to almost zero.',
        warning: 'It is not paid work: it runs on a tourist visa as an exchange, and you cannot receive a salary on that status. You need your own income and a cushion of €1,500–3,000 for your first sits.',
        steps: [
          'Create your profile on a platform (TrustedHousesitters is the biggest), with photos and verification.',
          'Start with short stays to collect reviews.',
          'Always respect the maximum tourist stay of each country.',
        ],
      },
      voluntariado: {
        visa: 'International Volunteering', short: 'Volunteering',
        reason: 'You want to travel on a tight budget. In volunteering you work a few hours a day and in exchange you get accommodation and food, so your monthly spending can get close to zero.',
        warning: 'You enter as a tourist and it usually does not generate income. Bring backup money for the flight and emergencies, and check the entry requirements of the country (for example, ETIAS in Europe).',
        steps: [
          'Compare platforms (Worldpackers, Workaway, WWOOF) based on the type of project.',
          'Create a profile with a photo and introduction, and write to several hosts.',
          'Read the host reviews and agree in writing on the hours and what is included.',
        ],
      },
    },
    tips: {
      english_basic: 'With basic English it will be harder to find work. Consider starting with a few weeks of study to build your level.',
      capital_low_study: 'Study programs start from around €3,000. With less than $2,000 USD, save a bit more or start with Volunteering or Au Pair.',
      time_short: 'For stays of 1 to 3 months this route pays off less; Volunteering and Pet Sitting are more flexible.',
      age_aupair: 'At 36 or older you probably exceed the age limit of most countries for Au Pair.',
      income_partial: 'With variable income, gather several months of proof (statements, invoices): that is what they usually check.',
      capital_low_pets: 'With little savings, make sure your remote income covers food and transport every month.',
      age_mature_work: 'Working Holiday usually has an age limit (up to 30 or 35 depending on the country). At your age, Work and Study or Digital Nomad are more open routes.',
    },
  },
}

type Answers = Record<number, string>

// Devuelve la ruta recomendada según las respuestas
function getRoute(a: Answers): { route: RouteKey; tips: (keyof typeof translations['es']['tips'])[] } {
  const goal = a[1], remote = a[2], capital = a[3], age = a[4], time = a[5], english = a[6]
  const tips: (keyof typeof translations['es']['tips'])[] = []
  let route: RouteKey

  if (goal === 'study') route = 'workstudy'
  else if (goal === 'kids') route = 'aupair'
  else if (goal === 'exchange') route = 'voluntariado'
  else if (goal === 'travel') {
    if (remote !== 'no') route = 'petsitting'
    else if (capital === 'low' || capital === 'medium') route = 'voluntariado'
    else if (age !== 'mature') route = 'workholidays'
    else route = 'workstudy'
  } else {
    // goal === 'work'
    if (remote === 'yes' || remote === 'partial') route = 'nomada'
    else if (capital === 'low') route = 'voluntariado'
    else if (age === 'mature') { route = 'workstudy'; tips.push('age_mature_work') }
    else route = 'workholidays'
  }

  if (route === 'nomada' && remote === 'partial') tips.push('income_partial')
  if (route === 'petsitting' && capital === 'low') tips.push('capital_low_pets')
  if (route === 'workstudy' && capital === 'low') tips.push('capital_low_study')
  if (route === 'aupair' && age === 'mature') tips.push('age_aupair')
  if (route === 'workholidays' && english === 'basic') tips.push('english_basic')
  if ((route === 'workstudy' || route === 'workholidays' || route === 'nomada') && time === 'short') tips.push('time_short')

  return { route, tips }
}

export default function VisaQuiz() {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [done, setDone] = useState(false)
  const { locale } = useLanguage()
  const t = pm(translations[locale], locale)
  const questions = t.questions

  function handleAnswer(value: string) {
    const newAnswers = { ...answers, [questions[current].id]: value }
    setAnswers(newAnswers)
    if (current + 1 < questions.length) {
      setCurrent(current + 1)
    } else {
      setDone(true)
    }
  }

  function restart() {
    setAnswers({})
    setCurrent(0)
    setDone(false)
  }

  const result = done ? getRoute(answers) : null
  const recommendation = result ? { ...ROUTE_STYLE[result.route], ...t.routes[result.route] } : null
  const alternatives = result
    ? ALTERNATIVES[result.route].map(k => ({ name: t.routes[k].short, href: ROUTE_STYLE[k].href, emoji: ROUTE_STYLE[k].emoji }))
    : []
  const progress = (current / questions.length) * 100

  if (done && result && recommendation) {
    return (
      <main style={{ minHeight: '100vh', backgroundColor: '#f8f7f4', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: 'calc(24px + var(--sal))', paddingRight: 'calc(24px + var(--sar))', marginLeft: 'calc(var(--sal) * -1)', marginRight: 'calc(var(--sar) * -1)', backgroundColor: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px' }}>←</Link>
          <span style={{ color: 'white', fontWeight: 'bold', fontSize: '16px' }}>{t.nav_brand}</span>
        </div>

        <div style={{ padding: '32px 20px 40px', maxWidth: '500px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '60px', marginBottom: '8px' }}>🎯</div>
            <h1 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '6px', color: '#1a1a2e' }}>{t.result_title}</h1>
            <p style={{ color: '#555555', fontSize: '14px' }}>{t.result_sub}</p>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.10)', marginBottom: '16px', borderTop: `4px solid ${recommendation.color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <span style={{ fontSize: '40px' }}>{recommendation.emoji}</span>
              <div>
                <p style={{ fontSize: '11px', color: '#555555', margin: 0, fontWeight: '600', textTransform: 'uppercase' as const }}>{t.result_label}</p>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0, color: recommendation.color }}>{recommendation.visa}</h2>
              </div>
            </div>
            <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#1a1a2e', marginBottom: '16px' }}>{recommendation.reason}</p>

            <div style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '14px', marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: '#9a3412', margin: '0 0 8px' }}>{t.know_title}</p>
              <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#1a1a2e', margin: 0 }}>{recommendation.warning}</p>
              {result.tips.map(key => (
                <p key={key} style={{ fontSize: '13px', lineHeight: '1.6', color: '#1a1a2e', margin: '8px 0 0' }}>• {t.tips[key]}</p>
              ))}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: '#1a1a2e', margin: '0 0 8px' }}>{t.steps_title}</p>
              {recommendation.steps.map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{ flexShrink: 0, width: '22px', height: '22px', borderRadius: '50%', backgroundColor: recommendation.color, color: 'white', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#1a1a2e', margin: 0 }}>{step}</p>
                </div>
              ))}
            </div>
            <Link
              href={recommendation.href}
              style={{ backgroundColor: recommendation.color, color: 'white', borderRadius: '12px', padding: '14px 24px', fontSize: '15px', fontWeight: 'bold', textDecoration: 'none', display: 'block', textAlign: 'center' as const }}
            >
              {t.result_cta}
            </Link>
          </div>

          <p style={{ fontSize: '13px', color: '#333333', marginBottom: '10px', fontWeight: '600' }}>{t.alternatives_label}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '24px' }}>
            {alternatives.map((alt, i) => (
              <Link key={i} href={alt.href} style={{ textDecoration: 'none' }}>
                <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '14px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '2px solid #f0f0f0' }}>
                  <div style={{ fontSize: '28px', marginBottom: '6px' }}>{alt.emoji}</div>
                  <p style={{ fontSize: '12px', fontWeight: '700', margin: 0, color: '#1a1a2e' }}>{alt.name}</p>
                </div>
              </Link>
            ))}
          </div>

          <p style={{ fontSize: '11px', lineHeight: '1.5', color: '#666666', textAlign: 'center', marginBottom: '16px' }}>{t.disclaimer}</p>

          <button
            onClick={restart}
            style={{ width: '100%', backgroundColor: 'transparent', border: '2px solid #e8572a', color: '#e8572a', borderRadius: '12px', padding: '12px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {t.restart}
          </button>
        </div>
      </main>
    )
  }

  const q = questions[current]

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#f8f7f4', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: 'calc(24px + var(--sal))', paddingRight: 'calc(24px + var(--sar))', marginLeft: 'calc(var(--sal) * -1)', marginRight: 'calc(var(--sar) * -1)', backgroundColor: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ color: 'white', textDecoration: 'none', fontSize: '20px' }}>←</Link>
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '16px' }}>{t.nav_brand}</span>
      </div>

      <div style={{ backgroundColor: '#e5e7eb', height: '4px' }}>
        <div style={{ backgroundColor: '#e8572a', height: '4px', width: `${progress}%`, transition: 'width 0.3s ease' }} />
      </div>

      <div style={{ padding: '32px 20px 40px', maxWidth: '500px', margin: '0 auto' }}>
        <p style={{ fontSize: '13px', color: '#555555', marginBottom: '8px', fontWeight: '600' }}>
          {t.progress_label(current + 1, questions.length)}
        </p>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>{q.emoji}</div>
        <h1 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '24px', lineHeight: '1.3', color: '#1a1a2e' }}>{q.question}</h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(opt.value)}
              style={{ backgroundColor: 'white', border: '2px solid #e5e7eb', borderRadius: '14px', padding: '16px 20px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' as const, transition: 'all 0.15s ease', color: '#1a1a2e' }}
              onMouseEnter={e => {
                (e.target as HTMLButtonElement).style.borderColor = '#e8572a'
                ;(e.target as HTMLButtonElement).style.backgroundColor = '#fff5f2'
              }}
              onMouseLeave={e => {
                (e.target as HTMLButtonElement).style.borderColor = '#e5e7eb'
                ;(e.target as HTMLButtonElement).style.backgroundColor = 'white'
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}