"use client"

import { motion } from "framer-motion"
import {
  Calendar,
  Globe,
  Handshake,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  User,
  Users,
  Home,
  Zap,
} from "lucide-react"
import Link from "next/link"

// Data for the page
const clientBenefits = [
  {
    title: "Уникальные места",
    description: "Найдите необычные места, которые не встретите в отелях",
    icon: Home
  },
  {
    title: "Живое общение",
    description: "Знакомьтесь с местными жителями и заводите друзей",
    icon: MessageCircle
  },
  {
    title: "Безопасность",
    description: "Все хозяева проходят проверку и верификацию",
    icon: ShieldCheck
  },
  {
    title: "Доступные цены",
    description: "Экономия на проживании в путешествиях",
    icon: Zap
  },
  {
    title: "Настоящий опыт",
    description: "Узнайте город глазами местных жителей",
    icon: MapPin
  }
];

// Benefits for hosts
const proBenefits = [
  {
    title: "Принимайте гостей",
    description: "Людей со всего мира у вас в гостях",
    icon: Users
  },
  {
    title: "Зарабатывайте",
    description: "На свободном пространстве в вашем доме",
    icon: Zap
  },
  {
    title: "Новые знакомства",
    description: "Общайтесь с интересными людьми со всего мира",
    icon: MessageCircle
  },
  {
    title: "Культурный обмен",
    description: "Делитесь своей культурой и традициями",
    icon: Globe
  },
  {
    title: "Гибкий график",
    description: "Принимайте гостей, когда вам удобно",
    icon: Calendar
  }
];

// Steps section data
const steps = [
  {
    title: "Регистрация",
    description: "Создайте аккаунт на платформе",
    icon: User
  },
  {
    title: "Поиск",
    description: "Найдите подходящее жильё или гостей",
    icon: Search
  },
  {
    title: "Общение",
    description: "Свяжитесь и договоритесь о деталях",
    icon: MessageCircle
  },
  {
    title: "Встреча",
    description: "Познакомьтесь и проведите время с пользой",
    icon: Handshake
  }
];

// FAQ data
const faqItems = [
  {
    question: "Как зарегистрироваться на платформе?",
    answer: "Нажмите на кнопку 'Регистрация' в правом верхнем углу и заполните необходимые данные."
  },
  {
    question: "Как стать хостом?",
    answer: "После регистрации перейдите в раздел 'Стать хостом' и заполните информацию о вашем жилье."
  },
  {
    question: "Как забронировать жильё?",
    answer: "Выберите понравившееся жильё, укажите даты и отправьте запрос хозяину."
  },
  {
    question: "Безопасно ли это?",
    answer: "Да, все пользователи проходят верификацию, а отзывы помогают поддерживать безопасное сообщество."
  },
  {
    question: "Есть ли комиссия?",
    answer: "Использование платформы бесплатное. Комиссия взимается только за дополнительные услуги."
  }
];

export default function HomePage() {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 bg-gradient-to-r from-primary-900 to-primary-800">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-700/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.7 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
          <motion.div 
            className="absolute top-1/3 right-1/4 w-72 h-72 bg-primary-800/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.7 }}
            transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
          />
          <motion.div 
            className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-primary-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.7 }}
            transition={{ duration: 1.5, delay: 1, ease: "easeOut" }}
          />
        </div>

        <div className="container mx-auto max-w-6xl text-center relative z-10 px-4">
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full shadow-sm mb-8 border border-white/20"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-sm font-medium text-white/90">Добро пожаловать в CouchSurfing</span>
          </motion.div>

          <motion.h1 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="text-white">
              Путешествуйте как местные
            </span>
          </motion.h1>

          <motion.p 
            className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto font-normal leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Откройте для себя уникальные места, познакомьтесь с местными жителями и найдите уютное жильё по всему миру
          </motion.p>

          <motion.div 
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mt-12"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div 
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto"
            >
              <Link
                href="/register"
                className="group w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <span className="mr-2">Найти жильё</span>
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                >
                  →
                </motion.span>
              </Link>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto"
            >
              <Link
                href="/host"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-transparent border-2 border-white hover:bg-white/10 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Plus className="w-5 h-5 mr-2" />
                Стать хостом
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Преимущества */}
      <section className="py-24 bg-primary-50">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-primary-900">Наши преимущества</h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto rounded-full"></div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Для клиентов */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              variants={containerVariants}
              className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-500 border border-primary-100"
            >
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-primary-600 rounded-2xl shadow-lg">
                    <User className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-primary-900">Для путешественников</h3>
                </div>
                <ul className="space-y-6">
                  {clientBenefits.map((benefit, i) => {
                    const Icon = benefit.icon;
                    return (
                      <motion.li
                        key={i}
                        className="flex items-start gap-4 text-lg text-primary-700"
                      >
                        <div className="p-2 bg-primary-100 rounded-xl mt-1 flex-shrink-0">
                          <Icon className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-primary-900">{benefit.title}</h4>
                          <p className="text-primary-600 text-sm">{benefit.description}</p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>

            {/* Для мастеров */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              variants={containerVariants}
              className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-500 border border-primary-100"
            >
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-primary-700 rounded-2xl shadow-lg">
                    <Plus className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-primary-900">Для хозяев</h3>
                </div>
                <ul className="space-y-6">
                  {proBenefits.map((benefit, i) => {
                    const Icon = benefit.icon;
                    return (
                      <motion.li
                        key={i}
                        className="flex items-start gap-4 text-lg text-primary-700"
                      >
                        <div className="p-2 bg-primary-50 rounded-xl mt-1 flex-shrink-0">
                          <Icon className="w-5 h-5 text-primary-700" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-primary-900">{benefit.title}</h4>
                          <p className="text-primary-600 text-sm">{benefit.description}</p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Как это работает */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-primary-900">Как это работает</h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto rounded-full"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={i}
                  className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-500 border border-primary-100 text-center"
                  initial="hidden"
                  whileInView="visible"
                  variants={containerVariants}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-sm font-bold text-primary-600 mb-2 tracking-wide">ШАГ {i + 1}</div>
                    <h3 className="text-base text-gray-800 font-semibold mb-1">{step.title}</h3>
                    <p className="text-sm text-gray-600">{step.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-primary-600 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0"
            animate={{
              background: [
                "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
              ],
            }}
            transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.h2
            className="text-4xl md:text-5xl font-bold mb-8 text-white"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            Готовы начать своё приключение?
          </motion.h2>

          <motion.p
            className="text-xl mb-12 max-w-3xl mx-auto leading-relaxed text-white/90 font-medium"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            Присоединяйтесь к нашему сообществу путешественников и хозяев по всему миру. Откройте для себя новые места и начните принимать гостей уже сегодня!
          </motion.p>

          <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-12 py-4 text-lg font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300"
            >
              <span className="mr-2">Начать сейчас</span>
              <motion.div animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}>
                →
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-primary-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold mb-12 text-center text-primary-900">Частые вопросы</h2>
          <div className="max-w-4xl mx-auto space-y-4">
            {faqItems.map((faq, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 bg-gray-900">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            className="flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary-600 rounded-xl text-white">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold">Couch surfing</span>
            </div>
            <p className="text-gray-400 text-lg leading-relaxed max-w-2xl font-medium">
              Присоединяйтесь к нашему сообществу путешественников и откройте для себя мир по-новому
            </p>
            <div className="w-16 h-1 bg-primary-600 rounded-full mt-4"></div>
          </motion.div>
        </div>
      </footer>
    </div>
  )
}
