AppSettingsPage({
  state: {
    prefixCount: 0,
    prefixes: [],
    editingIndex: -1, // -1 means showing list, >= 0 means editing that prefix
    tempTitle: '',
    tempPrompt: '',
    tempColor: '#10b981',
  },

  build(props) {
    const { settingsStorage } = props;
    
    // Check if returning from edit mode (saved in storage)
    const editingIndex = settingsStorage.getItem('editing_index');
    if (editingIndex !== null && editingIndex !== '') {
      this.state.editingIndex = parseInt(editingIndex, 10);
      this.state.tempTitle = settingsStorage.getItem('temp_title') || '';
      this.state.tempPrompt = settingsStorage.getItem('temp_prompt') || '';
      this.state.tempColor = settingsStorage.getItem('temp_color') || '#10b981';
      // Clear the editing state
      settingsStorage.removeItem('editing_index');
      settingsStorage.removeItem('temp_title');
      settingsStorage.removeItem('temp_prompt');
      settingsStorage.removeItem('temp_color');
    }
    
    // Load current state
    this.loadState(settingsStorage);
    
    // Check if first launch
    const isFirstLaunch = this.getFirstLaunch(settingsStorage);
    
    if (isFirstLaunch) {
      return this.buildHelpScreen(settingsStorage);
    }
    
    // Show either list or editor
    if (this.state.editingIndex >= 0) {
      return this.buildEditorScreen(settingsStorage);
    }
    
    return this.buildConfigScreen(settingsStorage);
  },

  loadState(settingsStorage) {
    const count = settingsStorage.getItem('prefix_count');
    this.state.prefixCount = count ? parseInt(count, 10) : 0;
    
    this.state.prefixes = [];
    for (let i = 0; i < this.state.prefixCount; i++) {
      const title = settingsStorage.getItem(`prefix_${i}_title`);
      if (title) {
        this.state.prefixes.push({
          title: title,
          color: settingsStorage.getItem(`prefix_${i}_color`) || '#10b981',
          prompt: settingsStorage.getItem(`prefix_${i}_prompt`) || '',
        });
      } else {
        this.state.prefixes.push({
          title: `Prefix ${i + 1}`,
          color: '#10b981',
          prompt: '',
        });
      }
    }
  },

  getFirstLaunch(settingsStorage) {
    const firstLaunch = settingsStorage.getItem('first_launch');
    return firstLaunch === null || firstLaunch === 'true';
  },

  setFirstLaunch(settingsStorage, value) {
    settingsStorage.setItem('first_launch', value.toString());
  },

  savePrefixData(settingsStorage, index, data) {
    settingsStorage.setItem(`prefix_${index}_title`, data.title);
    settingsStorage.setItem(`prefix_${index}_color`, data.color);
    settingsStorage.setItem(`prefix_${index}_prompt`, data.prompt);
  },

  buildHelpScreen(settingsStorage) {
    return View(
      { 
        style: { 
          padding: '20px',
          backgroundColor: '#ffffff'
        } 
      },
      [
        Text(
          { 
            style: { 
              fontSize: '24px', 
              fontWeight: 'bold',
              marginBottom: '20px',
              textAlign: 'center',
              color: '#333333'
            } 
          }, 
          ['System Prompt Prefixes']
        ),
        Text(
          { 
            style: { 
              fontSize: '16px',
              marginBottom: '30px',
              color: '#666666',
              lineHeight: '1.5'
            } 
          }, 
          ['Configure prefixes that will be prepended to your voice messages. Long-press the send button on your watch to select a prefix.']
        ),
        Button({
          label: 'Got it!',
          style: {
            marginTop: '30px',
            backgroundColor: '#10b981',
            color: '#ffffff',
          },
          onClick: () => {
            this.setFirstLaunch(settingsStorage, false);
            settingsStorage.setItem('reload', Date.now().toString());
          },
        }),
      ]
    );
  },

  buildEditorScreen(settingsStorage) {
    const colorPalette = [
      '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4',
      '#3b82f6', '#8b5cf6', '#d946ef', '#f43f5e', '#6b7280', '#000000'
    ];

    const index = this.state.editingIndex;
    
    return View(
      { 
        style: { 
          padding: '20px',
          backgroundColor: '#f5f5f5',
          height: '100%'
        } 
      },
      [
        // Header with back button
        View(
          { 
            style: { 
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: '20px'
            } 
          },
          [
            Button({
              label: '← Back',
              style: {
                backgroundColor: '#666666',
                marginRight: '10px',
              },
              onClick: () => {
                // Save changes before going back
                this.savePrefixData(settingsStorage, index, {
                  title: this.state.tempTitle || `Prefix ${index + 1}`,
                  color: this.state.tempColor,
                  prompt: this.state.tempPrompt,
                });
                this.state.editingIndex = -1;
                settingsStorage.setItem('reload', Date.now().toString());
              },
            }),
            Text(
              { 
                style: { 
                  fontSize: '20px', 
                  fontWeight: 'bold',
                  color: '#333333'
                } 
              }, 
              [`Edit Prefix ${index + 1}`]
            ),
          ]
        ),

        // Title input
        View(
          { style: { marginBottom: '15px' } },
          [
            Text(
              { style: { fontSize: '16px', fontWeight: 'bold', marginBottom: '5px', color: '#333333' } },
              ['Title:']
            ),
            TextInput({
              label: 'Enter title',
              value: this.state.tempTitle,
              style: {
                backgroundColor: '#ffffff',
                padding: '10px',
                borderRadius: '5px',
              },
              onChange: (val) => {
                this.state.tempTitle = val;
              },
            }),
          ]
        ),

        // Color picker
        View(
          { style: { marginBottom: '15px' } },
          [
            Text(
              { style: { fontSize: '16px', fontWeight: 'bold', marginBottom: '10px', color: '#333333' } },
              ['Color:']
            ),
            View(
              { 
                style: { 
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between'
                } 
              },
              colorPalette.map((color) => 
                View(
                  {
                    style: {
                      width: '40px',
                      height: '40px',
                      backgroundColor: color,
                      borderRadius: '20px',
                      margin: '5px',
                      border: this.state.tempColor === color ? '3px solid #000000' : 'none',
                    }
                  },
                  [
                    Button({
                      label: '',
                      style: {
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'transparent',
                      },
                      onClick: () => {
                        this.state.tempColor = color;
                        settingsStorage.setItem('reload', Date.now().toString());
                      },
                    }),
                  ]
                )
              )
            ),
          ]
        ),

        // Preview button
        View(
          { 
            style: { 
              marginBottom: '20px',
              padding: '15px',
              backgroundColor: this.state.tempColor,
              borderRadius: '8px',
              alignItems: 'center'
            } 
          },
          [
            Text(
              { 
                style: { 
                  color: '#ffffff',
                  fontSize: '18px',
                  fontWeight: 'bold'
                } 
              },
              [this.state.tempTitle || `Prefix ${index + 1}`]
            ),
          ]
        ),

        // Prompt textarea
        View(
          { style: { flex: 1, marginBottom: '15px' } },
          [
            Text(
              { style: { fontSize: '16px', fontWeight: 'bold', marginBottom: '5px', color: '#333333' } },
              ['System Prompt:']
            ),
            TextInput({
              label: 'Enter system prompt...',
              value: this.state.tempPrompt,
              multiline: true,
              style: {
                backgroundColor: '#ffffff',
                padding: '10px',
                borderRadius: '5px',
                height: '200px',
                textAlignVertical: 'top',
              },
              onChange: (val) => {
                this.state.tempPrompt = val;
              },
            }),
          ]
        ),

        // Save button
        Button({
          label: 'Save & Back',
          style: {
            backgroundColor: '#10b981',
            color: '#ffffff',
            marginTop: '10px',
          },
          onClick: () => {
            this.savePrefixData(settingsStorage, index, {
              title: this.state.tempTitle || `Prefix ${index + 1}`,
              color: this.state.tempColor,
              prompt: this.state.tempPrompt,
            });
            this.state.editingIndex = -1;
            settingsStorage.setItem('reload', Date.now().toString());
          },
        }),
      ]
    );
  },

  buildConfigScreen(settingsStorage) {
    const prefixItems = [];
    
    for (let i = 0; i < this.state.prefixCount; i++) {
      const prefix = this.state.prefixes[i] || { title: `Prefix ${i + 1}`, color: '#10b981' };
      
      prefixItems.push(
        View(
          { 
            style: { 
              marginBottom: '10px',
            } 
          },
          [
            Button({
              label: `${i + 1}. ${prefix.title}`,
              style: {
                backgroundColor: prefix.color,
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 'bold',
                padding: '15px',
                borderRadius: '8px',
                textAlign: 'left',
              },
              onClick: () => {
                // Open editor for this prefix
                this.state.editingIndex = i;
                this.state.tempTitle = prefix.title;
                this.state.tempPrompt = prefix.prompt;
                this.state.tempColor = prefix.color;
                settingsStorage.setItem('reload', Date.now().toString());
              },
            }),
          ]
        )
      );
    }

    return View(
      { 
        style: { 
          padding: '20px',
          backgroundColor: '#f5f5f5'
        } 
      },
      [
        // Header
        Text(
          { 
            style: { 
              fontSize: '22px', 
              fontWeight: 'bold',
              marginBottom: '20px',
              textAlign: 'center',
              color: '#333333'
            } 
          }, 
          ['Prefix Configuration']
        ),
        
        // Counter section
        View(
          { 
            style: { 
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              padding: '15px',
              backgroundColor: '#ffffff',
              borderRadius: '8px',
            } 
          },
          [
            Text(
              { style: { fontSize: '16px', color: '#333333' } },
              ['Number of prefixes:']
            ),
            View(
              { 
                style: { 
                  flexDirection: 'row',
                  alignItems: 'center'
                } 
              },
              [
                Button({
                  label: '-',
                  style: {
                    width: '40px',
                    height: '40px',
                    fontSize: '20px',
                    backgroundColor: '#666666',
                  },
                  onClick: () => {
                    if (this.state.prefixCount > 0) {
                      const newCount = this.state.prefixCount - 1;
                      settingsStorage.setItem('prefix_count', newCount.toString());
                      settingsStorage.setItem('reload', Date.now().toString());
                    }
                  },
                }),
                Text(
                  { 
                    style: { 
                      fontSize: '20px',
                      fontWeight: 'bold',
                      marginHorizontal: '15px',
                      minWidth: '30px',
                      textAlign: 'center',
                      color: '#333333'
                    } 
                  },
                  [this.state.prefixCount.toString()]
                ),
                Button({
                  label: '+',
                  style: {
                    width: '40px',
                    height: '40px',
                    fontSize: '20px',
                    backgroundColor: '#10b981',
                  },
                  onClick: () => {
                    if (this.state.prefixCount < 20) {
                      const index = this.state.prefixCount;
                      settingsStorage.setItem(`prefix_${index}_title`, `Prefix ${index + 1}`);
                      settingsStorage.setItem(`prefix_${index}_color`, '#10b981');
                      settingsStorage.setItem(`prefix_${index}_prompt`, '');
                      settingsStorage.setItem('prefix_count', (index + 1).toString());
                      settingsStorage.setItem('reload', Date.now().toString());
                    }
                  },
                }),
              ]
            ),
          ]
        ),
        
        // Sync button
        Button({
          label: 'Sync to Watch',
          style: {
            marginBottom: '20px',
            backgroundColor: '#3b82f6',
            color: '#ffffff',
          },
          onClick: () => {
            const prefixes = [];
            for (let i = 0; i < this.state.prefixCount; i++) {
              const title = settingsStorage.getItem(`prefix_${i}_title`);
              const color = settingsStorage.getItem(`prefix_${i}_color`);
              const prompt = settingsStorage.getItem(`prefix_${i}_prompt`);
              if (title) {
                prefixes.push({ id: `prefix_${i}`, title, color: color || '#10b981', prompt: prompt || '' });
              }
            }
            settingsStorage.setItem('sync:prefixes', JSON.stringify(prefixes));
          },
        }),
        
        // Instructions
        Text(
          { 
            style: { 
              fontSize: '14px',
              color: '#666666',
              marginBottom: '15px',
              fontStyle: 'italic'
            } 
          },
          ['Tap on a prefix to edit title, color and prompt']
        ),
        
        // Prefix list
        ...prefixItems,
        
        // Empty state
        this.state.prefixCount === 0 ? 
          Text(
            { 
              style: { 
                textAlign: 'center',
                color: '#999999',
                marginTop: '30px',
                fontSize: '16px'
              } 
            },
            ['No prefixes configured. Use + button to add.']
          ) : null,
        
        // Help button
        Button({
          label: '? Help',
          style: {
            marginTop: '30px',
            backgroundColor: '#666666',
          },
          onClick: () => {
            this.setFirstLaunch(settingsStorage, true);
            settingsStorage.setItem('reload', Date.now().toString());
          },
        }),
      ]
    );
  },
});
