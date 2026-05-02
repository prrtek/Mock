export interface SyllabusTopic {
  id: string;
  name: string;
  subject: 'quant' | 'reasoning' | 'english' | 'ga';
  highYield: boolean;
}

export const SSC_CGL_SYLLABUS: SyllabusTopic[] = [
  // --- Quantitative Aptitude ---
  { id: 'q_percentage', name: 'Percentages', subject: 'quant', highYield: true },
  { id: 'q_ratio', name: 'Ratio & Proportion', subject: 'quant', highYield: true },
  { id: 'q_profit_loss', name: 'Profit, Loss & Discount', subject: 'quant', highYield: true },
  { id: 'q_si_ci', name: 'Simple & Compound Interest', subject: 'quant', highYield: true },
  { id: 'q_average', name: 'Averages', subject: 'quant', highYield: false },
  { id: 'q_mixture', name: 'Mixture & Alligation', subject: 'quant', highYield: false },
  { id: 'q_time_work', name: 'Time & Work / Pipes & Cisterns', subject: 'quant', highYield: true },
  { id: 'q_speed_dist', name: 'Speed, Time & Distance / Trains', subject: 'quant', highYield: true },
  { id: 'q_number_sys', name: 'Number System & LCM/HCF', subject: 'quant', highYield: false },
  { id: 'q_algebra', name: 'Algebra & Simplification', subject: 'quant', highYield: true },
  { id: 'q_geometry', name: 'Geometry (Triangles, Circles, Polygons)', subject: 'quant', highYield: true },
  { id: 'q_mensuration', name: 'Mensuration (2D & 3D)', subject: 'quant', highYield: true },
  { id: 'q_trigo', name: 'Trigonometry & Heights/Distances', subject: 'quant', highYield: true },
  { id: 'q_di', name: 'Data Interpretation (Bar, Pie, Table)', subject: 'quant', highYield: true },

  // --- General Intelligence & Reasoning ---
  { id: 'r_analogy', name: 'Analogy (Semantic, Symbolic, Figural)', subject: 'reasoning', highYield: true },
  { id: 'r_classification', name: 'Classification (Odd one out)', subject: 'reasoning', highYield: true },
  { id: 'r_series', name: 'Series (Number, Alphabet, Figural)', subject: 'reasoning', highYield: true },
  { id: 'r_coding', name: 'Coding-Decoding', subject: 'reasoning', highYield: true },
  { id: 'r_blood_rel', name: 'Blood Relations', subject: 'reasoning', highYield: false },
  { id: 'r_direction', name: 'Direction & Distance', subject: 'reasoning', highYield: false },
  { id: 'r_syllogism', name: 'Syllogism', subject: 'reasoning', highYield: true },
  { id: 'r_venn', name: 'Venn Diagrams', subject: 'reasoning', highYield: true },
  { id: 'r_math_op', name: 'Mathematical Operations', subject: 'reasoning', highYield: true },
  { id: 'r_dice_cube', name: 'Dice & Cubes', subject: 'reasoning', highYield: false },
  { id: 'r_paper_fold', name: 'Paper Folding & Cutting', subject: 'reasoning', highYield: true },
  { id: 'r_mirror_water', name: 'Mirror & Water Images', subject: 'reasoning', highYield: true },
  { id: 'r_embedded_fig', name: 'Embedded Figures & Completion', subject: 'reasoning', highYield: true },

  // --- English Comprehension ---
  { id: 'e_error_spot', name: 'Spotting Errors', subject: 'english', highYield: true },
  { id: 'e_fill_blank', name: 'Fill in the Blanks', subject: 'english', highYield: true },
  { id: 'e_syn_ant', name: 'Synonyms & Antonyms', subject: 'english', highYield: true },
  { id: 'e_spelling', name: 'Spellings / Mis-spelt Words', subject: 'english', highYield: false },
  { id: 'e_idioms', name: 'Idioms & Phrases', subject: 'english', highYield: true },
  { id: 'e_one_word', name: 'One Word Substitution', subject: 'english', highYield: true },
  { id: 'e_sentence_imp', name: 'Sentence Improvement', subject: 'english', highYield: true },
  { id: 'e_active_passive', name: 'Active & Passive Voice', subject: 'english', highYield: true },
  { id: 'e_direct_indirect', name: 'Direct & Indirect Speech', subject: 'english', highYield: true },
  { id: 'e_para_jumble', name: 'Para Jumbles (Sentence Rearrangement)', subject: 'english', highYield: true },
  { id: 'e_cloze_test', name: 'Cloze Test', subject: 'english', highYield: true },
  { id: 'e_reading_comp', name: 'Reading Comprehension', subject: 'english', highYield: true },

  // --- General Awareness ---
  { id: 'g_history', name: 'History (Ancient)', subject: 'ga', highYield: true },
  { id: 'g_histor', name: 'History (Medieval)', subject: 'ga', highYield: false },
  { id: 'g_histoy', name: 'History (Modern)', subject: 'ga', highYield: true },
  { id: 'g_polity', name: 'Polity & Constitution', subject: 'ga', highYield: true },
  { id: 'g_geography', name: 'Geography (Indian & World)', subject: 'ga', highYield: true },
  { id: 'g_economy', name: 'Economics & Five Year Plans', subject: 'ga', highYield: false },
  { id: 'g_physics', name: 'Physics', subject: 'ga', highYield: false },
  { id: 'g_chemistry', name: 'Chemistry', subject: 'ga', highYield: false },
  { id: 'g_biology', name: 'Biology & Human Body', subject: 'ga', highYield: true },
  { id: 'g_static_gk', name: 'Static GK (Firsts, Superlatives, HQs)', subject: 'ga', highYield: true },
  { id: 'g_art_culture', name: 'Art & Culture (Dances, Festivals)', subject: 'ga', highYield: true },
  { id: 'g_current_affairs', name: 'Current Affairs (Last 6 Months)', subject: 'ga', highYield: true },
  { id: 'g_awards_books', name: 'Awards, Honors & Books', subject: 'ga', highYield: true },
  { id: 'g_sports', name: 'Sports & Tournaments', subject: 'ga', highYield: false }
];
