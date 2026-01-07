document.addEventListener('DOMContentLoaded', function() {
    document.addEventListener('dragover', function(e) {
        if (e.target.closest('.team-area') || e.target.closest('.character-card')) {
            return;
        }
        e.preventDefault();
        e.dataTransfer.dropEffect = 'none';
    });

    document.addEventListener('drop', function(e) {
        if (e.target.closest('.team-area') || e.target.closest('.character-card')) {
            return;
        }
        e.preventDefault();
    });
    function closeImageModal() {
    imageModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Сбрасываем изображение для экономии памяти
    modalImage.src = '';
}

    const charactersGrid = document.getElementById('characters-grid');
    const teamArea = document.getElementById('team-area');
    const teamCountElement = document.querySelector('.team-count');
    const totalLevelElement = document.getElementById('total-level');
    const avgStrengthElement = document.getElementById('avg-strength');
    const avgAgilityElement = document.getElementById('avg-agility');
    const avgIntelligenceElement = document.getElementById('avg-intelligence');
    const saveTeamBtn = document.getElementById('save-team-btn');
    const clearTeamBtn = document.getElementById('clear-team-btn');
    const notification = document.getElementById('notification');
    
    const imageModal = document.getElementById('image-modal');
    const closeModal = document.getElementById('close-modal');
    const modalImage = document.getElementById('modal-image');
    const modalCharacterName = document.getElementById('modal-character-name');
    const modalCharacterClass = document.getElementById('modal-character-class');
    const modalCharacterStats = document.getElementById('modal-character-stats');
    
    let allCharacters = [];
    let teamMembers = [];
    
    loadCharacters();
    loadTeamFromStorage();
    setupModalListeners();
    
    
    function setupModalListeners() {
        closeModal.addEventListener('click', closeImageModal);
        
        imageModal.addEventListener('click', function(e) {
            if (e.target === imageModal) {
                closeImageModal();
            }
        });
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && imageModal.style.display === 'block') {
                closeImageModal();
            }
        });
    }
    
        function openImageModal(character) {
            // Устанавливаем изображение
            modalImage.src = character.image;
            modalImage.alt = character.name;
            
            // Добавляем обработчик ошибки
            modalImage.onerror = function() {
                this.src = 'https://via.placeholder.com/800x600/2d2d4d/aaaaff?text=Image+Not+Found';
                this.style.objectFit = 'cover'; // Для placeholder используем cover
            };
            
            // Устанавливаем информацию о персонаже
            modalCharacterName.textContent = character.name;
            modalCharacterClass.textContent = `${character.class} (Рівень ${character.level})`;
            
            // Создаем статистику
            modalCharacterStats.innerHTML = `
                <div class="modal-stat-item">
                    <h4>Навички:</h4>
                    <div class="modal-skills-container">
                        ${character.skills.map(skill => {
                            let skillClass = 'modal-skill-tag';
                            if (skill === 'Magic') skillClass += ' magic';
                            if (skill === 'Leadership') skillClass += ' leadership';
                            return `<span class="${skillClass}">${skill}</span>`;
                        }).join('')}
                    </div>
                </div>
                <div class="modal-stat-item">
                    <h4>Сила</h4>
                    <span class="modal-stat-value">${character.stats.strength}</span>
                    <span class="modal-stat-label">бали</span>
                </div>
                <div class="modal-stat-item">
                    <h4>Спритність</h4>
                    <span class="modal-stat-value">${character.stats.agility}</span>
                    <span class="modal-stat-label">бали</span>
                </div>
                <div class="modal-stat-item">
                    <h4>Інтелект</h4>
                    <span class="modal-stat-value">${character.stats.intelligence}</span>
                    <span class="modal-stat-label">бали</span>
                </div>
            `;
            
            // Показываем модальное окно
            imageModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // Автоматически прокручиваем к началу модального окна
            imageModal.scrollTop = 0;
        }
    
    
    function loadCharacters() {
        fetch('players.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Не вдалося завантажити дані персонажів');
                }
                return response.json();
            })
            .then(characters => {
                allCharacters = characters;
                displayCharacters(characters);
                showNotification('Персонажі успішно завантажені!', 'success');
            })
            .catch(error => {
                console.error('Помилка завантаження персонажів:', error);
                showNotification('Помилка завантаження персонажів. Спробуйте оновити сторінку.', 'error');
            });
    }
    
    function displayCharacters(characters) {
        charactersGrid.innerHTML = '';
        
        characters.forEach(character => {
            const characterCard = createCharacterCard(character);
            charactersGrid.appendChild(characterCard);
        });
    }
    
    function createCharacterCard(character) {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.dataset.id = character.id;
        
        const hasRequiredSkill = character.skills.some(skill => 
            skill === 'Magic' || skill === 'Leadership'
        );
        
        const isInTeam = teamMembers.some(member => member.id === character.id);
        
        card.innerHTML = `
            <div class="image-container" style="position: relative;">
                <img src="${character.image}" alt="${character.name}" class="character-image" 
                     onerror="this.src='https://via.placeholder.com/300x200/2d2d4d/aaaaff?text=No+Image'">
                <div class="image-hint">Натисніть для збільшення</div>
            </div>
            <div class="character-info">
                <div class="character-name">
                    <span>${character.name}</span>
                    <span class="character-level">Рівень ${character.level}</span>
                </div>
                <div class="character-class">${character.class}</div>
                
                <div class="skills-list">
                    <h4>Навички:</h4>
                    <div class="skills">
                        ${character.skills.map(skill => {
                            let skillClass = 'skill-tag';
                            if (skill === 'Magic') skillClass += ' magic';
                            if (skill === 'Leadership') skillClass += ' leadership';
                            return `<span class="${skillClass}">${skill}</span>`;
                        }).join('')}
                    </div>
                </div>
                
                <div class="stats">
                    <h4>Характеристики:</h4>
                    <div class="stat-item">
                        <span class="stat-label">Сила:</span>
                        <span class="stat-value">${character.stats.strength}</span>
                    </div>
                    <div class="stat-bar">
                        <div class="stat-fill strength-fill" style="width: ${character.stats.strength}%"></div>
                    </div>
                    
                    <div class="stat-item">
                        <span class="stat-label">Спритність:</span>
                        <span class="stat-value">${character.stats.agility}</span>
                    </div>
                    <div class="stat-bar">
                        <div class="stat-fill agility-fill" style="width: ${character.stats.agility}%"></div>
                    </div>
                    
                    <div class="stat-item">
                        <span class="stat-label">Інтелект:</span>
                        <span class="stat-value">${character.stats.intelligence}</span>
                    </div>
                    <div class="stat-bar">
                        <div class="stat-fill intelligence-fill" style="width: ${character.stats.intelligence}%"></div>
                    </div>
                </div>
                
                <button type="button" class="add-to-team-btn ${!hasRequiredSkill || isInTeam ? 'disabled' : ''}" 
                        ${!hasRequiredSkill || isInTeam ? 'disabled' : ''}>
                    ${!hasRequiredSkill ? 'Не підходить (немає Magic/Leadership)' : 
                      isInTeam ? 'Вже в команді' : 'Додати в команду'}
                </button>
            </div>
        `;
        
        const addButton = card.querySelector('.add-to-team-btn');
        if (addButton && !addButton.disabled) {
            addButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                addToTeam(character);
            });
        }
        
        const characterImage = card.querySelector('.character-image');
        characterImage.addEventListener('click', (e) => {
            e.stopPropagation();
            openImageModal(character);
        });
        
        card.setAttribute('draggable', 'true');
        card.addEventListener('dragstart', handleDragStart);
        
        return card;
    }
    
    function addToTeam(character) {
        if (teamMembers.length >= 3) {
            showNotification('Максимальний розмір команди - 3 персонажі!', 'error');
            return;
        }
        
        const hasRequiredSkill = character.skills.some(skill => 
            skill === 'Magic' || skill === 'Leadership'
        );
        
        if (!hasRequiredSkill) {
            showNotification(`${character.name} не має навичок Magic або Leadership!`, 'error');
            return;
        }
        
        if (teamMembers.some(member => member.id === character.id)) {
            showNotification(`${character.name} вже є в команді!`, 'error');
            return;
        }
        
        teamMembers.push(character);
        updateTeamDisplay();
        showNotification(`${character.name} додано до команди!`, 'success');
    }
    
    function updateTeamDisplay() {
        teamCountElement.textContent = `(${teamMembers.length}/3)`;
        teamArea.innerHTML = '';
        
        if (teamMembers.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'empty-team-message';
            emptyMessage.innerHTML = `
                <i class="fas fa-hand-point-left"></i>
                <p>Перетягніть персонажів сюди або натисніть кнопку "Додати в команду"</p>
            `;
            teamArea.appendChild(emptyMessage);
        } else {
            const teamMembersContainer = document.createElement('div');
            teamMembersContainer.className = 'team-members';
            
            teamMembers.forEach(member => {
                const memberCard = document.createElement('div');
                memberCard.className = 'team-member-card double-click-hint';
                memberCard.dataset.id = member.id;
                
                memberCard.innerHTML = `
                    <div class="team-member-name">${member.name}</div>
                    <div class="team-member-class">${member.class} (рівень ${member.level})</div>
                    <div class="team-member-skills">
                        ${member.skills.map(skill => {
                            let skillClass = 'team-member-skill';
                            if (skill === 'Magic') skillClass += ' magic';
                            if (skill === 'Leadership') skillClass += ' leadership';
                            return `<span class="${skillClass}">${skill}</span>`;
                        }).join('')}
                    </div>
                `;
                
                memberCard.addEventListener('dblclick', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromTeam(member.id);
                });
                
                memberCard.addEventListener('click', (e) => {
                    if (e.detail === 1) {
                        openImageModal(member);
                    }
                });
                
                teamMembersContainer.appendChild(memberCard);
            });
            
            teamArea.appendChild(teamMembersContainer);
        }
        
        updateTeamStats();
        updateCharacterCards();
        saveTeamToStorage();
    }
    
    function removeFromTeam(characterId) {
        const characterIndex = teamMembers.findIndex(member => member.id === characterId);
        
        if (characterIndex !== -1) {
            const removedCharacter = teamMembers[characterIndex];
            teamMembers.splice(characterIndex, 1);
            updateTeamDisplay();
            showNotification(`${removedCharacter.name} видалено з команди`, 'info');
        }
    }
    
    function updateTeamStats() {
        if (teamMembers.length === 0) {
            totalLevelElement.textContent = '0';
            avgStrengthElement.textContent = '0';
            avgAgilityElement.textContent = '0';
            avgIntelligenceElement.textContent = '0';
            return;
        }
        
        const totalLevel = teamMembers.reduce((sum, member) => sum + member.level, 0);
        const avgStrength = Math.round(teamMembers.reduce((sum, member) => sum + member.stats.strength, 0) / teamMembers.length);
        const avgAgility = Math.round(teamMembers.reduce((sum, member) => sum + member.stats.agility, 0) / teamMembers.length);
        const avgIntelligence = Math.round(teamMembers.reduce((sum, member) => sum + member.stats.intelligence, 0) / teamMembers.length);
        
        totalLevelElement.textContent = totalLevel;
        avgStrengthElement.textContent = avgStrength;
        avgAgilityElement.textContent = avgAgility;
        avgIntelligenceElement.textContent = avgIntelligence;
    }
    
    function updateCharacterCards() {
        const characterCards = document.querySelectorAll('.character-card');
        
        characterCards.forEach(card => {
            const characterId = parseInt(card.dataset.id);
            const character = allCharacters.find(char => char.id === characterId);
            const addButton = card.querySelector('.add-to-team-btn');
            
            if (character) {
                const hasRequiredSkill = character.skills.some(skill => 
                    skill === 'Magic' || skill === 'Leadership'
                );
                
                const isInTeam = teamMembers.some(member => member.id === characterId);
                
                if (addButton) {
                    if (!hasRequiredSkill || isInTeam) {
                        addButton.disabled = true;
                        addButton.classList.add('disabled');
                        addButton.textContent = !hasRequiredSkill ? 
                            'Не підходить (немає Magic/Leadership)' : 
                            'Вже в команді';
                    } else {
                        addButton.disabled = false;
                        addButton.classList.remove('disabled');
                        addButton.textContent = 'Додати в команду';
                    }
                }
            }
        });
    }
    
    function handleDragStart(e) {
        e.preventDefault();
        const characterId = parseInt(e.target.closest('.character-card').dataset.id);
        e.dataTransfer.setData('text/plain', characterId.toString());
        e.dataTransfer.effectAllowed = 'move';
        
        e.target.closest('.character-card').classList.add('dragging');
    }
    
    teamArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        this.classList.add('drag-over');
    });
    
    teamArea.addEventListener('dragleave', function() {
        this.classList.remove('drag-over');
    });
    
    teamArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const characterId = parseInt(e.dataTransfer.getData('text/plain'));
        const character = allCharacters.find(char => char.id === characterId);
        
        if (character) {
            addToTeam(character);
        }
        
        document.querySelectorAll('.character-card').forEach(card => {
            card.classList.remove('dragging');
        });
    });
    
    function saveTeamToStorage() {
        const teamIds = teamMembers.map(member => member.id);
        localStorage.setItem('fantasyTeam', JSON.stringify(teamIds));
    }
    
    function loadTeamFromStorage() {
        const savedTeam = localStorage.getItem('fantasyTeam');
        
        if (savedTeam) {
            try {
                const teamIds = JSON.parse(savedTeam);
                
                teamMembers = [];
                teamIds.forEach(id => {
                    const character = allCharacters.find(char => char.id === id);
                    if (character) {
                        teamMembers.push(character);
                    }
                });
                
                updateTeamDisplay();
                showNotification('Команда завантажена зі збереження', 'info');
            } catch (error) {
                console.error('Помилка завантаження команди:', error);
                localStorage.removeItem('fantasyTeam');
            }
        }
    }
    
    
    saveTeamBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        saveTeamToStorage();
        showNotification('Команда збережена успішно!', 'success');
    });
    
    clearTeamBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (teamMembers.length > 0) {
            if (confirm('Ви впевнені, що хочете очистити команду?')) {
                teamMembers = [];
                updateTeamDisplay();
                showNotification('Команда очищена', 'info');
            }
        } else {
            showNotification('Команда вже порожня', 'info');
        }
    });
    
    function showNotification(message, type = 'info') {
        notification.textContent = message;
        notification.className = 'notification';
        notification.classList.add(type, 'show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
});
