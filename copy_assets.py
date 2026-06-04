import shutil
import os

src_logo = "/Users/mo/.gemini/antigravity-ide/brain/f3dd9d70-ade7-4221-8594-5fc25ab924e2/trench_chimp_logo_1780596725135.png"
src_banner = "/Users/mo/.gemini/antigravity-ide/brain/f3dd9d70-ade7-4221-8594-5fc25ab924e2/treehouse_banner_1780596738023.png"

dest_logo = "public/assets/trench_chimp_logo.png"
dest_banner = "public/assets/treehouse_banner.png"

os.makedirs("public/assets", exist_ok=True)

print(f"Copying logo from {src_logo} to {dest_logo}...")
shutil.copy(src_logo, dest_logo)

print(f"Copying banner from {src_banner} to {dest_banner}...")
shutil.copy(src_banner, dest_banner)

print("Asset copying completed successfully!")
