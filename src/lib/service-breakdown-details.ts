const photo0 = "/images/03-smaller-services/strategic-communications/breakdown-multimedia.jpg";
const photo1 = "/images/03-smaller-services/strategic-communications/breakdown-strategic-communication.jpg";
const photo2 = "/images/03-smaller-services/strategic-communications/breakdown-public-relations.jpg";
const photo3 = "/images/03-smaller-services/digital-media-marketing/breakdown-digital-strategy.jpg";
const photo4 = "/images/03-smaller-services/digital-media-marketing/breakdown-social-content.jpg";
const photo5 = "/images/03-smaller-services/digital-media-marketing/breakdown-search-marketing.jpg";
const photo6 = "/images/03-smaller-services/professional-capacity-building/breakdown-digital-skills.jpg";
const photo7 = "/images/03-smaller-services/professional-capacity-building/breakdown-leadership-development.jpg";
const photo8 = "/images/03-smaller-services/professional-capacity-building/breakdown-institutional-capacity.jpg";
const photo9 = "/images/03-smaller-services/management-business-advisory/breakdown-business-strategy.jpg";
const photo10 = "/images/03-smaller-services/management-business-advisory/breakdown-governance.jpg";
const photo11 = "/images/03-smaller-services/management-business-advisory/breakdown-project-delivery.jpg";
const photo12 = "/images/03-smaller-services/research-development/breakdown-market-research.jpg";
const photo13 = "/images/03-smaller-services/research-development/breakdown-product-testing.jpg";
const photo14 = "/images/03-smaller-services/research-development/breakdown-monitoring-evaluation.jpg";
const photo15 = "/images/03-smaller-services/data-analytics-intelligence/breakdown-data-quality.jpg";
const photo16 = "/images/03-smaller-services/data-analytics-intelligence/breakdown-decision-analytics.jpg";
const photo17 = "/images/03-smaller-services/data-analytics-intelligence/breakdown-performance-dashboards.jpg";

type Detail = { image: string; alt: string; description: string; preparation: string };

// A fixed set of editorial summaries complements the live CMS offering lists.
export const serviceBreakdownDetails: Record<string, Detail> = {
  "Multimedia": {
    image: photo0,
    alt: "A Ugandan camera crew filming an interview",
    description: "We turn events, interviews and organisational stories into photographs and films people can use. Coverage is planned around your audience, the important moments and where the content will be shared. Photography, longer films and short clips can be coordinated in one brief.",
    preparation: "Share your event date, location, programme and the formats you need. We agree coverage, editing and delivery before production.",
  },
  "Strategic Communication": {
    image: photo1,
    alt: "Ugandan planners developing audience messages",
    description: "We help you decide what your organisation needs to say, who needs to hear it and how to reach them. This includes clear messages, internal communication and consistent campaign materials. The work connects individual posts, presentations and announcements to your wider organisational priorities.",
    preparation: "Bring your communication goals, audience groups and existing materials. The agreed scope can include a message framework, channel plan and content priorities.",
  },
  "Public Relations": {
    image: photo2,
    alt: "A Ugandan spokesperson speaking with journalists",
    description: "We help organisations explain their work to the media and maintain relationships with stakeholders. Support includes press materials, media engagement and plans for keeping key groups informed. The focus is on clear, accurate information and a consistent public message.",
    preparation: "Tell us about the announcement, event or issue and the people you need to reach. We agree the materials and engagement plan; media coverage is not guaranteed.",
  },
  "Digital Strategy and Campaigns": {
    image: photo3,
    alt: "Ugandan marketers planning a digital campaign",
    description: "We connect your digital activity to a clear objective, such as awareness, registrations or enquiries. We review your audience and current channels, then set campaign priorities, messages and useful measures. Reporting helps you decide what to continue and what to change.",
    preparation: "Share your goal, budget, audience and existing results. We agree the campaign plan, content responsibilities and reporting measures.",
  },
  "Social Media and Content": {
    image: photo4,
    alt: "A Ugandan creator photographing a handmade product",
    description: "We help your channels explain your offer clearly and stay consistent. Support can combine publishing plans, copywriting, email content and website messages. Each piece is shaped around the audience and the action you want them to take, rather than posting for its own sake.",
    preparation: "Bring your brand materials, channels and content needs. We agree themes, publishing frequency and an approval process that works for your team.",
  },
  "Search and Paid Advertising": {
    image: photo5,
    alt: "Ugandan specialists reviewing search campaign results",
    description: "We help people find your organisation through relevant search content and planned paid campaigns. We review the offer, audience and website before choosing activity. Results are assessed against agreed goals, with adjustments to content, targeting or spending where needed.",
    preparation: "Share your website, target audience and available budget. We agree the channels and measures; advertising does not guarantee sales or enquiries.",
  },
  "Professional and Digital Skills": {
    image: photo6,
    alt: "A Ugandan instructor teaching laptop skills",
    description: "We build training around the tasks people carry out at work. Sessions can strengthen professional communication, planning and practical digital skills. Relevant examples and exercises help participants practise, ask questions and connect learning to their own responsibilities.",
    preparation: "Tell us who will attend, their current skill level and the tasks they need to improve. We agree learning objectives, materials and delivery format.",
  },
  "Leadership and Team Development": {
    image: photo7,
    alt: "A Ugandan facilitator leading a team workshop",
    description: "We support managers and teams with the skills needed to work together, guide people and make decisions. Workshops, retreats, coaching and mentoring can address specific workplace challenges. The focus is on practical habits and actions participants can apply in their roles.",
    preparation: "Share the team\u2019s responsibilities and the challenges you want to address. We agree session topics and any coaching or follow up included in the programme.",
  },
  "Institutional Capacity and Learning Support": {
    image: photo8,
    alt: "Ugandan managers reviewing a training needs assessment",
    description: "We help organisations understand capability gaps before deciding what learning is needed. Support can include needs assessments, capacity development and resources that reinforce training. Where agreed, follow up reviews how participants are applying the learning at work.",
    preparation: "Bring your organisational priorities and existing learning plans. We agree the assessment, development activities and how progress will be reviewed.",
  },
  "Strategy and Business Development": {
    image: photo9,
    alt: "A Ugandan advisor discussing a business growth plan",
    description: "We help leadership teams clarify their direction and assess opportunities for growth. The work connects objectives to practical actions, responsibilities and available resources. Advice is based on your current position and the challenges your organisation needs to solve.",
    preparation: "Share your plans, priorities and the decisions ahead. Agreed outputs can include a strategy, opportunity review or action plan.",
  },
  "Organisational Development and Governance": {
    image: photo10,
    alt: "A Ugandan consultant explaining organisational roles",
    description: "We examine how roles, reporting lines, people systems and decision making support your organisation. Recommendations focus on clearer responsibilities and workable processes. Changes are shaped with the relevant teams rather than assuming every organisation needs restructuring.",
    preparation: "Bring your current structure and the issues affecting staff or leadership. We agree the review scope and any implementation support.",
  },
  "Performance and Project Delivery": {
    image: photo11,
    alt: "A Ugandan project coordinator reviewing a task board",
    description: "We help teams turn plans into coordinated work and track progress. Support can cover project planning, performance measures and process improvement. The aim is to identify gaps or delays, clarify ownership and make progress reviews more useful.",
    preparation: "Share the project or process, current responsibilities and reporting needs. We agree priorities, measures and the practical support required.",
  },
  "Market Research": {
    image: photo12,
    alt: "A Ugandan researcher interviewing a market trader",
    description: "We gather evidence about customers, markets and the context around your offer. Studies can explore demand, behaviour or feasibility before a major decision. Methods are chosen to answer the agreed questions, and findings explain both the evidence and its limitations.",
    preparation: "Tell us the decision you are considering and what you need to learn. We agree the audience, research methods and reporting scope.",
  },
  "Innovation and Product Testing": {
    image: photo13,
    alt: "A Ugandan participant testing a household product",
    description: "We help you test the assumptions behind a new product, service or idea. Research gathers feedback from relevant people and explores whether the proposed offer meets a real need. Findings can guide improvements before you commit further resources.",
    preparation: "Share the idea, target users and assumptions you want to test. We agree how feedback will be gathered and which questions the study can answer.",
  },
  "Monitoring, Evaluation and Learning": {
    image: photo14,
    alt: "Ugandan programme staff reviewing monitoring records",
    description: "We help programmes track activities, assess results and use evidence to improve. Monitoring follows agreed indicators over time, while evaluation examines specific questions about delivery or outcomes. Learning reports bring the findings together with practical recommendations.",
    preparation: "Bring programme objectives, available records and reporting requirements. We agree indicators, tools or evaluation questions suited to the assignment.",
  },
  "Data Management and Quality": {
    image: photo15,
    alt: "A Ugandan data officer checking survey records",
    description: "We help teams organise information and understand whether it is fit for use. This includes reviewing sources, collection methods, missing values and inconsistent records. Better data practices provide a clearer foundation for analysis and regular reporting.",
    preparation: "Share your data sources and current collection or reporting process. We agree quality checks, improvements and the limits that need to remain visible.",
  },
  "Analytics and Decision Support": {
    image: photo16,
    alt: "Ugandan analysts interpreting statistical findings",
    description: "We examine information to answer the questions behind planning and management decisions. Analysis can identify patterns, trends or relationships, with findings explained in plain language. Recommendations stay grounded in what the available data can reasonably show.",
    preparation: "Tell us the decisions you need to make and the information available. We agree the analysis questions, methods and interpretation of results.",
  },
  "Dashboards and Performance Reporting": {
    image: photo17,
    alt: "A Ugandan specialist presenting performance dashboards",
    description: "We present agreed measures in clear reports and visual views. Dashboards can help teams review performance, compare periods and spot areas that need attention. Reporting is organised around the questions users need to answer, not simply the amount of data available.",
    preparation: "Share your key measures, report users and reporting frequency. We agree the views, data sources and any guidance needed to use the outputs.",
  },
};
