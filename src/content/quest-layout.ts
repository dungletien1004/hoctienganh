// Một lượt chơi dở lưu chỉ số bước (save.quest.step). Khi chia lại các bước của một nhiệm vụ,
// tăng QUEST_LAYOUT và ghi ở đây: chỉ số cũ -> chỉ số mới của đúng bước đó.
export const QUEST_LAYOUT = 2;

export const OLD_STEPS: Record<string, number[]> = {
  q_colours: [0, 1, 4, 5, 7],
  q_cafe: [0, 6, 7],
  q_recipe: [0, 3, 4],
  q_farm: [0, 1, 3, 7],
  q_forest: [0, 1, 8, 9],
  q_side_lost_cat: [0, 5, 6],
  q_side_fountain: [0, 5, 6],
  q_side_pip_story: [0, 6],
};
