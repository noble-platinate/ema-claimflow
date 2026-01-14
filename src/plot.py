import matplotlib.pyplot as plt

# -----------------------------
# 0. Global font settings
# -----------------------------
plt.rcParams["font.family"] = "Calibri"   # make sure Calibri is installed on your system

# -----------------------------
# 1. Data from your table
# -----------------------------
years = ["Mar '23", "Mar '24", "Mar '25", "Mar '26 YTD"]

active_children = [166, 578, 1499, 1765]
centers = [7, 30, 62, 76]
bliss_schools = [0, 0, 2, 11]
therapists = [87, 216, 425, 403]

# Dark blue palette
color_children   = "#102A6B"  # deepest
color_therapists = "#1E3E8A"
color_centers    = "#3058B5"
color_bliss      = "#4C75D9"

text_color = "#0B1B3D"

# -----------------------------
# 2. Create figure and axes
# -----------------------------
fig, ax1 = plt.subplots(figsize=(10, 5))

# Left axis: Active Children
line_children, = ax1.plot(
    years, active_children,
    marker='o',
    linewidth=2.5,
    color=color_children,
    label='Active Children'
)
ax1.set_xlabel("Year", color=text_color)
ax1.set_ylabel("Active Children", color=text_color)
ax1.tick_params(axis='y', colors=text_color)
ax1.tick_params(axis='x', colors=text_color)

# -----------------------------
# 3. Right axis: other metrics
# -----------------------------
ax2 = ax1.twinx()

line_therapists, = ax2.plot(
    years, therapists,
    marker='o',
    linestyle='--',
    linewidth=2,
    color=color_therapists,
    label='Therapists'
)
line_centers, = ax2.plot(
    years, centers,
    marker='o',
    linewidth=2,
    color=color_centers,
    label='Centers'
)
line_bliss, = ax2.plot(
    years, bliss_schools,
    marker='o',
    linewidth=2,
    color=color_bliss,
    label='BLISS Schools'
)

ax2.set_ylabel("Operational Metrics", color=text_color)
ax2.tick_params(axis='y', colors=text_color)

# Optional axis ranges
# ax1.set_ylim(0, 2000)
# ax2.set_ylim(0, 500)

# -----------------------------
# 4. Title, legend, styling
# -----------------------------
plt.title("Operational Scale & Growth", color=text_color, fontsize=16, pad=15)

# Combine legends from both axes
lines = [line_children, line_therapists, line_centers, line_bliss]
labels = [l.get_label() for l in lines]
ax1.legend(lines, labels, loc='upper left', frameon=False)

# Remove grid
ax1.grid(False)
ax2.grid(False)

# Clean white background
fig.patch.set_facecolor("white")
ax1.set_facecolor("white")
ax2.set_facecolor("white")

plt.tight_layout()

# Show or save
plt.show()
